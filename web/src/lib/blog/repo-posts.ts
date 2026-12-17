import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { estimateReadingMinutes, htmlToPlainText, sanitizeBlogHtml, slugify } from "./sanitize";
import { runBlogSeoChecklist } from "./seo-check";

export type RepoBlogPost = {
  fileName: string;
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  authorName: string;
  authorBio: string;
  status: "draft" | "published";
  publishedAt: string | null;
  bodyHtml: string;
  plainBody: string;
  readingMinutes: number;
};

const BANNED_AI_PHRASES = [
  "in today's fast-paced",
  "delve into",
  "let's dive in",
  "game-changer",
  "revolutionize",
  "unlock the full potential",
  "seamless integration",
  "robust ecosystem",
  "tapestry of",
  "in conclusion,",
  "to wrap up,",
];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/`([^`]+)`/g, (_, code: string) => `<code>${escapeHtml(code)}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

/**
 * Convert clean Markdown (or pass through editorial HTML) into sanitizer-safe HTML.
 */
export function markdownOrHtmlToSafeHtml(rawBody: string): string {
  const trimmed = rawBody.trim();
  if (!trimmed) return "";

  const lines = trimmed.split(/\r?\n/);
  const out: string[] = [];
  let inCode = false;
  let codeLines: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (!listType) return;
    out.push(`</${listType}>`);
    listType = null;
  };

  const flushTable = () => {
    if (!tableRows.length) return;
    const [head, ...rest] = tableRows;
    const bodyRows = rest.filter((row) => !row.every((cell) => /^:?-{2,}:?$/.test(cell.trim())));
    out.push("<table><thead><tr>");
    for (const cell of head) out.push(`<th>${formatInlineMarkdown(cell.trim())}</th>`);
    out.push("</tr></thead><tbody>");
    for (const row of bodyRows) {
      out.push("<tr>");
      for (const cell of row) out.push(`<td>${formatInlineMarkdown(cell.trim())}</td>`);
      out.push("</tr>");
    }
    out.push("</tbody></table>");
    tableRows = [];
  };

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      flushList();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        inCode = false;
        codeLines = [];
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const s = line.trim();
    if (!s) {
      flushList();
      flushTable();
      continue;
    }

    // Pass raw HTML block lines cleanly through to the sanitizer.
    if (/^<(h[2-4]|p|ul|ol|li|pre|blockquote|table|thead|tbody|tr|th|td|figure|hr|div)\b/i.test(s) || /^<\/(ul|ol|pre|blockquote|table|thead|tbody|tr|figure|div)>/i.test(s)) {
      flushList();
      flushTable();
      out.push(line);
      continue;
    }

    if (s.startsWith("|") && s.endsWith("|")) {
      flushList();
      const cells = s.slice(1, -1).split("|");
      tableRows.push(cells);
      continue;
    }
    flushTable();

    const headingMatch = s.match(/^(#{2,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      out.push(`<h${level}>${formatInlineMarkdown(headingMatch[2].trim())}</h${level}>`);
      continue;
    }

    const ulMatch = s.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== "ul") {
        flushList();
        listType = "ul";
        out.push("<ul>");
      }
      out.push(`<li>${formatInlineMarkdown(ulMatch[1].trim())}</li>`);
      continue;
    }

    const olMatch = s.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== "ol") {
        flushList();
        listType = "ol";
        out.push("<ol>");
      }
      out.push(`<li>${formatInlineMarkdown(olMatch[1].trim())}</li>`);
      continue;
    }

    flushList();

    if (s.startsWith("> ")) {
      out.push(`<blockquote><p>${formatInlineMarkdown(s.slice(2).trim())}</p></blockquote>`);
      continue;
    }

    if (s === "---") {
      out.push("<hr>");
      continue;
    }

    out.push(`<p>${formatInlineMarkdown(s)}</p>`);
  }

  flushList();
  flushTable();
  if (inCode && codeLines.length) {
    out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }

  return sanitizeBlogHtml(out.join("\n"));
}

export function parseRepoPostFile(fileName: string, rawContent: string): RepoBlogPost {
  const match = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Blog file "${fileName}" is missing YAML frontmatter block (--- ... ---).`);
  }

  const meta: Record<string, string> = {};
  const listMeta: Record<string, string[]> = {};
  let activeListKey: string | null = null;

  for (const line of match[1].split(/\r?\n/)) {
    const listItemMatch = line.match(/^\s+-\s+(.+)$/);
    if (listItemMatch && activeListKey) {
      const item = listItemMatch[1].trim().replace(/^["']|["']$/g, "");
      if (item) {
        listMeta[activeListKey] ??= [];
        listMeta[activeListKey].push(item);
      }
      continue;
    }

    const idx = line.indexOf(":");
    if (idx <= 0) {
      activeListKey = null;
      continue;
    }
    const key = line.slice(0, idx).trim();
    const rawVal = line.slice(idx + 1).trim();
    if (!key) {
      activeListKey = null;
      continue;
    }
    if (!rawVal) {
      activeListKey = key;
      listMeta[key] ??= [];
      continue;
    }
    activeListKey = null;
    if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
      listMeta[key] = rawVal
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
      continue;
    }
    meta[key] = rawVal.replace(/^["']|["']$/g, "");
  }

  const parsedTags = listMeta.tags?.length
    ? listMeta.tags
    : (meta.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

  const title = meta.title?.trim() || "";
  const slug = slugify(meta.slug || title);
  const bodyHtml = markdownOrHtmlToSafeHtml(match[2]);
  const plainBody = htmlToPlainText(bodyHtml);
  const readingMinutes = estimateReadingMinutes(bodyHtml);

  return {
    fileName,
    slug,
    title,
    excerpt: meta.excerpt?.trim() || "",
    categorySlug: (meta.categorySlug || meta.category)?.trim() || "developer-tutorials",
    tags: parsedTags,
    seoTitle: meta.seoTitle?.trim() || title,
    seoDescription: meta.seoDescription?.trim() || meta.excerpt?.trim() || "",
    featuredImageUrl: meta.featuredImageUrl?.trim() || null,
    featuredImageAlt: meta.featuredImageAlt?.trim() || null,
    authorName: meta.authorName?.trim() || "Zain Saeed",
    authorBio:
      meta.authorBio?.trim() ||
      "Software Engineer specializing in mobile apps (Flutter & Android Kotlin), full-stack web admin backends, and micro-SaaS products.",
    status: meta.status === "draft" ? "draft" : "published",
    publishedAt: meta.publishedAt?.trim() || null,
    bodyHtml,
    plainBody,
    readingMinutes,
  };
}

export function validateRepoPost(post: RepoBlogPost, webRoot: string): string[] {
  const issues: string[] = [];

  if (!post.title || post.title.length < 30 || post.title.length > 70) {
    issues.push(`${post.fileName}: title length (${post.title.length}) should be 30–70 chars.`);
  }
  if (!post.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) {
    issues.push(`${post.fileName}: slug "${post.slug}" must be lowercase kebab-case.`);
  }
  if (post.seoTitle.length > 60) {
    issues.push(`${post.fileName}: seoTitle (${post.seoTitle.length}) exceeds 60 chars.`);
  }
  if (post.seoDescription.length < 110 || post.seoDescription.length > 165) {
    issues.push(`${post.fileName}: seoDescription (${post.seoDescription.length}) must be 110–165 chars.`);
  }
  if ((post.bodyHtml.match(/<h1\b/gi) || []).length > 0) {
    issues.push(`${post.fileName}: body must not contain <h1> (use <h2>/<h3> only).`);
  }
  if ((post.bodyHtml.match(/<h2\b/gi) || []).length < 3) {
    issues.push(`${post.fileName}: add at least 3 <h2> sections so Table of Contents activates.`);
  }
  const words = post.plainBody.split(/\s+/).filter(Boolean).length;
  if (post.status === "published" && words < 800) {
    issues.push(`${post.fileName}: published articles require >= 800 words (found ${words}).`);
  }
  if ((post.bodyHtml.match(/href="\/[^"]+"/gi) || []).length < 2) {
    issues.push(`${post.fileName}: include at least 2 internal links (e.g. /services/..., /projects, /about, /contact).`);
  }
  const lower = post.plainBody.toLowerCase();
  const banned = BANNED_AI_PHRASES.filter((p) => lower.includes(p));
  if (banned.length) {
    issues.push(`${post.fileName}: contains banned AI cliché(s): ${banned.join(", ")}.`);
  }
  if (post.featuredImageUrl) {
    if (!post.featuredImageAlt) {
      issues.push(`${post.fileName}: featuredImageAlt is required when featuredImageUrl is set.`);
    }
    if (post.featuredImageUrl.startsWith("/") && !post.featuredImageUrl.startsWith("/api/")) {
      const publicFile = path.join(webRoot, "public", post.featuredImageUrl.replace(/^\/+/, ""));
      if (!fs.existsSync(publicFile)) {
        issues.push(`${post.fileName}: referenced image "${post.featuredImageUrl}" does not exist under web/public.`);
      }
    }
  }

  const checklistErrors = runBlogSeoChecklist({
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    bodyHtml: post.bodyHtml,
    featuredImageUrl: post.featuredImageUrl,
    featuredImageAlt: post.featuredImageAlt,
  }).filter((w) => w.severity === "error");

  for (const err of checklistErrors) {
    issues.push(`${post.fileName}: ${err.message}`);
  }

  return issues;
}

export function loadRepoBlogPosts(webRoot: string): { posts: RepoBlogPost[]; contentHash: string } {
  const dir = path.join(/* turbopackIgnore: true */ webRoot, "content", "posts");
  if (!fs.existsSync(dir)) return { posts: [], contentHash: "empty" };

  const files = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .sort((a, b) => a.localeCompare(b));

  const hash = createHash("sha256");
  const posts: RepoBlogPost[] = [];
  for (const fileName of files) {
    const raw = fs.readFileSync(path.join(dir, fileName), "utf8");
    hash.update(fileName);
    hash.update("\0");
    hash.update(raw);
    posts.push(parseRepoPostFile(fileName, raw));
  }

  return {
    posts,
    contentHash: `repo-posts-${hash.digest("hex").slice(0, 16)}`,
  };
}
