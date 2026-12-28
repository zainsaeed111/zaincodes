import { and, asc, desc, eq, ilike, lte, or, sql } from "drizzle-orm";
import { ensureSchema, getDb, getWebRoot } from "@/db/client";
import { loadRepoBlogPosts, type RepoBlogPost } from "./repo-posts";
import {
  blogCategories,
  blogPostRevisions,
  blogPosts,
  blogPostTags,
  blogSlugRedirects,
  blogTags,
} from "@/db/schema";
import { CACHE_TAGS, cachedPublic } from "@/lib/cache";
import { applyEditorialFixes } from "./editorial-fixes";

export async function promoteDueScheduledPosts() {
  await ensureSchema();
  const db = getDb();
  const now = new Date();
  await db
    .update(blogPosts)
    .set({ status: "published", publishedAt: now, updatedAt: now })
    .where(and(eq(blogPosts.status, "scheduled"), lte(blogPosts.scheduledFor, now)));
}

function liveStatusFilter() {
  const now = new Date();
  return or(
    eq(blogPosts.status, "published"),
    and(eq(blogPosts.status, "scheduled"), lte(blogPosts.scheduledFor, now)),
  );
}

async function listPublishedPostsUncached(opts?: {
  limit?: number;
  offset?: number;
  categorySlug?: string;
  q?: string;
}) {
  await ensureSchema();
  const db = getDb();
  const limit = opts?.limit ?? 20;
  const offset = opts?.offset ?? 0;

  let categoryId: number | null = null;
  if (opts?.categorySlug) {
    const [cat] = await db
      .select()
      .from(blogCategories)
      .where(eq(blogCategories.slug, opts.categorySlug))
      .limit(1);
    if (!cat) return { posts: [], total: 0, category: null };
    categoryId = cat.id;
  }

  const filters = [liveStatusFilter()];
  if (categoryId != null) filters.push(eq(blogPosts.categoryId, categoryId));
  if (opts?.q?.trim()) {
    const q = `%${opts.q.trim()}%`;
    filters.push(or(ilike(blogPosts.title, q), ilike(blogPosts.excerpt, q))!);
  }

  const where = and(...filters);
  const posts = await db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      featuredImageUrl: blogPosts.featuredImageUrl,
      featuredImageAlt: blogPosts.featuredImageAlt,
      readingMinutes: blogPosts.readingMinutes,
      publishedAt: blogPosts.publishedAt,
      authorName: blogPosts.authorName,
      categoryId: blogPosts.categoryId,
      categoryName: blogCategories.name,
      categorySlug: blogCategories.slug,
    })
    .from(blogPosts)
    .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
    .where(where)
    .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id))
    .limit(limit)
    .offset(offset);

  const [{ value: total }] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(blogPosts)
    .where(where);

  const category =
    opts?.categorySlug != null
      ? (
          await db.select().from(blogCategories).where(eq(blogCategories.slug, opts.categorySlug)).limit(1)
        )[0] || null
      : null;

  return { posts, total: Number(total) || 0, category };
}

async function getPublishedPostBySlugUncached(slug: string) {
  await ensureSchema();
  const db = getDb();
  const [post] = await db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      body: blogPosts.body,
      bodyHtml: blogPosts.bodyHtml,
      featuredImageUrl: blogPosts.featuredImageUrl,
      featuredImageAlt: blogPosts.featuredImageAlt,
      seoTitle: blogPosts.seoTitle,
      seoDescription: blogPosts.seoDescription,
      canonicalUrl: blogPosts.canonicalUrl,
      ogImageUrl: blogPosts.ogImageUrl,
      authorName: blogPosts.authorName,
      authorBio: blogPosts.authorBio,
      readingMinutes: blogPosts.readingMinutes,
      publishedAt: blogPosts.publishedAt,
      updatedAt: blogPosts.updatedAt,
      categoryId: blogPosts.categoryId,
      categoryName: blogCategories.name,
      categorySlug: blogCategories.slug,
      status: blogPosts.status,
    })
    .from(blogPosts)
    .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
    .where(and(eq(blogPosts.slug, slug), liveStatusFilter()))
    .limit(1);

  if (post) return { post: applyEditorialFixes(post), redirectedFrom: null as string | null };

  const [redir] = await db
    .select()
    .from(blogSlugRedirects)
    .where(eq(blogSlugRedirects.fromSlug, slug))
    .limit(1);
  if (!redir) return { post: null, redirectedFrom: null };

  const [target] = await db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      body: blogPosts.body,
      bodyHtml: blogPosts.bodyHtml,
      featuredImageUrl: blogPosts.featuredImageUrl,
      featuredImageAlt: blogPosts.featuredImageAlt,
      seoTitle: blogPosts.seoTitle,
      seoDescription: blogPosts.seoDescription,
      canonicalUrl: blogPosts.canonicalUrl,
      ogImageUrl: blogPosts.ogImageUrl,
      authorName: blogPosts.authorName,
      authorBio: blogPosts.authorBio,
      readingMinutes: blogPosts.readingMinutes,
      publishedAt: blogPosts.publishedAt,
      updatedAt: blogPosts.updatedAt,
      categoryId: blogPosts.categoryId,
      categoryName: blogCategories.name,
      categorySlug: blogCategories.slug,
      status: blogPosts.status,
    })
    .from(blogPosts)
    .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
    .where(and(eq(blogPosts.slug, redir.toSlug), liveStatusFilter()))
    .limit(1);

  return { post: target ? applyEditorialFixes(target) : null, redirectedFrom: slug };
}

async function listRelatedPostsUncached(postId: number, categoryId: number | null, limit = 3) {
  await ensureSchema();
  const db = getDb();
  const filters = [liveStatusFilter(), sql`${blogPosts.id} <> ${postId}`];
  if (categoryId != null) filters.push(eq(blogPosts.categoryId, categoryId));
  return db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      featuredImageUrl: blogPosts.featuredImageUrl,
      readingMinutes: blogPosts.readingMinutes,
      publishedAt: blogPosts.publishedAt,
    })
    .from(blogPosts)
    .where(and(...filters))
    .orderBy(desc(blogPosts.publishedAt))
    .limit(limit);
}

async function listBlogCategoriesUncached() {
  await ensureSchema();
  return getDb().select().from(blogCategories).orderBy(asc(blogCategories.name));
}

async function listBlogTagsUncached() {
  await ensureSchema();
  return getDb().select().from(blogTags).orderBy(asc(blogTags.name));
}

async function getPostTagNamesUncached(postId: number) {
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select({ name: blogTags.name, slug: blogTags.slug })
    .from(blogPostTags)
    .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
    .where(eq(blogPostTags.postId, postId));
  return rows;
}

export async function listRevisions(postId: number) {
  await ensureSchema();
  return getDb()
    .select()
    .from(blogPostRevisions)
    .where(eq(blogPostRevisions.postId, postId))
    .orderBy(desc(blogPostRevisions.version))
    .limit(30);
}

/**
 * Repo-post fallback: posts committed under web/content/posts must serve
 * even when Neon compute is suspended (free-tier allowance exhausted) and
 * the ISR/unstable_cache layer is cold after a redeploy. DB posts win on
 * slug conflicts; repo posts fill the gaps. When the DB is unreachable the
 * blog degrades to repo posts instead of erroring.
 */
const REPO_CATEGORY_NAMES: Record<string, string> = {
  "ai-tools-automation": "AI Tools & Automation",
  "web-full-stack-development": "Web & Full-Stack Development",
  "mobile-development": "Mobile Development",
  "developer-tutorials": "Developer Tutorials",
  "technology-trends-analysis": "Technology Trends & Analysis",
};

export function repoPublishedPosts(): RepoBlogPost[] {
  try {
    return loadRepoBlogPosts(getWebRoot()).posts.filter((p) => p.status === "published");
  } catch {
    return [];
  }
}

function repoPostDate(post: RepoBlogPost): Date | null {
  if (!post.publishedAt) return null;
  const parsed = new Date(post.publishedAt);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function repoListItem(post: RepoBlogPost, index: number) {
  return {
    id: -(index + 1),
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    featuredImageUrl: post.featuredImageUrl,
    featuredImageAlt: post.featuredImageAlt,
    readingMinutes: post.readingMinutes,
    publishedAt: repoPostDate(post),
    authorName: post.authorName,
    categoryId: null as number | null,
    categoryName: REPO_CATEGORY_NAMES[post.categorySlug] ?? null,
    categorySlug: post.categorySlug,
  };
}

async function listPublishedPostsSafe(opts?: {
  limit?: number;
  offset?: number;
  categorySlug?: string;
  q?: string;
}) {
  const limit = opts?.limit ?? 20;
  const offset = opts?.offset ?? 0;
  const repo = repoPublishedPosts()
    .filter((p) => !opts?.categorySlug || p.categorySlug === opts.categorySlug)
    .filter(
      (p) =>
        !opts?.q?.trim() ||
        `${p.title} ${p.excerpt}`.toLowerCase().includes(opts.q.trim().toLowerCase()),
    )
    .map(repoListItem);
  try {
    const result = await listPublishedPostsUncached({ ...opts, limit: limit + repo.length, offset: 0 });
    const dbSlugs = new Set(result.posts.map((p) => p.slug));
    const merged = [...result.posts, ...repo.filter((p) => !dbSlugs.has(p.slug))]
      .map((p) => applyEditorialFixes(p))
      .sort(
      (a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0),
    );
    return {
      posts: merged.slice(offset, offset + limit),
      total: Math.max(result.total, merged.length),
      category: result.category,
    };
  } catch {
    const sorted = [...repo].map((p) => applyEditorialFixes(p)).sort(
      (a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0),
    );
    return {
      posts: sorted.slice(offset, offset + limit),
      total: sorted.length,
      category: opts?.categorySlug
        ? {
            id: 0,
            slug: opts.categorySlug,
            name: REPO_CATEGORY_NAMES[opts.categorySlug] ?? opts.categorySlug,
          }
        : null,
    };
  }
}

async function getPublishedPostBySlugSafe(slug: string) {
  const repo = repoPublishedPosts().find((p) => p.slug === slug);
  try {
    const result = await getPublishedPostBySlugUncached(slug);
    if (result.post || !repo) return result;
  } catch {
    if (!repo) throw new Error(`Blog post "${slug}" unavailable: database unreachable.`);
  }
  if (!repo) return { post: null, redirectedFrom: null as string | null };
  const publishedAt = repoPostDate(repo) ?? new Date();
  return {
    post: applyEditorialFixes({
      id: -1,
      slug: repo.slug,
      title: repo.title,
      excerpt: repo.excerpt,
      body: repo.plainBody,
      bodyHtml: repo.bodyHtml,
      featuredImageUrl: repo.featuredImageUrl,
      featuredImageAlt: repo.featuredImageAlt,
      seoTitle: repo.seoTitle,
      seoDescription: repo.seoDescription,
      canonicalUrl: null,
      ogImageUrl: repo.featuredImageUrl,
      authorName: repo.authorName,
      authorBio: repo.authorBio,
      readingMinutes: repo.readingMinutes,
      publishedAt,
      updatedAt: publishedAt,
      categoryId: null as number | null,
      categoryName: REPO_CATEGORY_NAMES[repo.categorySlug] ?? null,
      categorySlug: repo.categorySlug,
      status: "published" as const,
    }),
    redirectedFrom: null as string | null,
  };
}

async function listRelatedPostsSafe(postId: number, categoryId: number | null, limit = 3) {
  try {
    const related = await listRelatedPostsUncached(postId, categoryId, limit);
    if (related.length >= limit) return related.map((p) => applyEditorialFixes(p));
    const seen = new Set(related.map((p) => p.slug));
    const extra = repoPublishedPosts()
      .filter((p) => !seen.has(p.slug))
      .map((p, i) => {
        const item = repoListItem(p, i);
        return applyEditorialFixes({
          id: item.id,
          slug: item.slug,
          title: item.title,
          excerpt: item.excerpt,
          featuredImageUrl: item.featuredImageUrl,
          readingMinutes: item.readingMinutes,
          publishedAt: item.publishedAt,
        });
      });
    return [...related, ...extra].map((p) => applyEditorialFixes(p)).slice(0, limit);
  } catch {
    return repoPublishedPosts()
      .slice(0, limit)
      .map((p, i) => {
        const item = repoListItem(p, i);
        return applyEditorialFixes({
          id: item.id,
          slug: item.slug,
          title: item.title,
          excerpt: item.excerpt,
          featuredImageUrl: item.featuredImageUrl,
          readingMinutes: item.readingMinutes,
          publishedAt: item.publishedAt,
        });
      });
  }
}

async function listBlogCategoriesSafe() {
  try {
    return await listBlogCategoriesUncached();
  } catch {
    return Object.entries(REPO_CATEGORY_NAMES).map(([slug, name], i) => ({
      id: i + 1,
      slug,
      name,
    }));
  }
}

async function listBlogTagsSafe() {
  try {
    return await listBlogTagsUncached();
  } catch {
    const seen = new Map<string, { id: number; slug: string; name: string }>();
    for (const post of repoPublishedPosts()) {
      for (const tag of post.tags) {
        const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (slug && !seen.has(slug)) {
          seen.set(slug, { id: seen.size + 1, slug, name: tag });
        }
      }
    }
    return [...seen.values()];
  }
}

async function getPostTagNamesSafe(postId: number) {
  if (postId < 0) {
    const repo = repoPublishedPosts();
    const post = repo[-postId - 1] ?? repo[0];
    return (post?.tags ?? []).map((name) => ({
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));
  }
  try {
    return await getPostTagNamesUncached(postId);
  } catch {
    return [];
  }
}

/** Cached public reads — blog mutations invalidate the blog tag (instant-live). */
export const listPublishedPosts = cachedPublic(listPublishedPostsSafe, "blog-posts-v4", [CACHE_TAGS.blog]);
export const getPublishedPostBySlug = cachedPublic(getPublishedPostBySlugSafe, "blog-post-v4", [CACHE_TAGS.blog]);
export const listRelatedPosts = cachedPublic(listRelatedPostsSafe, "blog-related-v4", [CACHE_TAGS.blog]);
export const listBlogCategories = cachedPublic(listBlogCategoriesSafe, "blog-categories-v4", [CACHE_TAGS.blog]);
export const listBlogTags = cachedPublic(listBlogTagsSafe, "blog-tags-v4", [CACHE_TAGS.blog]);
export const getPostTagNames = cachedPublic(getPostTagNamesSafe, "blog-post-tags-v4", [CACHE_TAGS.blog]);
