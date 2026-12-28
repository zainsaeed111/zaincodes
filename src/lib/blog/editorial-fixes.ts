/**
 * Editorial fix pack applied 26 Dec 2026 (Zain approved).
 * DB posts win on slug conflicts and some DB copies carry an empty
 * seoDescription / flattened tables / old service pitches, so these
 * slug-keyed overrides run on whichever source served the post.
 * Published dates are never invented here: byline uses the post's own
 * publishedAt; updatedAt only moves to the fix date for posts changed.
 */
export const EDITORIAL_FIX_DATE = new Date("2026-12-26T00:00:00Z");
export const FINISHING_FIX_DATE = new Date("2026-12-28T00:00:00Z");

export const META_DESCRIPTIONS: Record<string, string> = {
  "claude-opus-5-6-vs-sonnet-5-6-coding-2027":
    "Claude Opus 5.6 vs Sonnet 5.6 for coding: $4/$20 vs $2/$10 per million tokens, Anthropic-reported benchmarks, and when Opus earns double the price.",
  "google-play-february-2027-deadlines-checklist":
    "February 2027 brings three Google Play deadlines in two weeks: trader status, 16 KB page sizes, and memory limits. What each rule says and what to fix first.",
  "claude-code-2x-usage-free-reset-december-2026":
    "Claude Code usage counts at half rate until January 3, 2027. The one-time free reset expired on December 25 PKT — who qualified, and how the half-rate window works.",
  "android-developer-verification-2027-register-before-march-1":
    "Android developer verification: global rollout January 2027, register by 1 March 2027. Play-only vs outside-Play checklists, fees and D-U-N-S timing.",
  "ai-agents-now-use-your-computer-skydive-gemini-copilot":
    "ChatGPT Skydive, Gemini Agent, and GitHub Copilot computer use compared: prices, limits, safety rules, and which agent fits desktop, Google, or developer work.",
  "gemini-helium-explained-price-free-access-should-you-switch":
    "Gemini Helium promises the same quality with over 40% fewer output tokens at $1.50/$7.50 per million. Price, free access, and whether developers should switch.",
  "flutter-16-kb-page-size-google-play-fix-2027":
    "Play Console warning about 16 KB memory page sizes? Find the guilty native library in your Flutter app and fix it before Google Play's 1 February 2027 deadline.",
  "cursor-is-now-grok-build-claude-code-2027":
    "Cursor became Grok Build with new plans. The real comparison is $30 Premium vs $20 Claude Code if you need Claude/GPT models. Stay or switch in 2027?",
  "deploy-nextjs-16-on-hostinger-fix-turbopack":
    "Next.js 16 build crashing on Hostinger with a Turbopack globals.css panic? The Webpack build fix, monorepo branch setup, and env variables that get it live.",
};

const ENV_TABLE = `<table><thead><tr><th>Variable</th><th>Recommended value</th><th>Why it breaks if missing</th></tr></thead><tbody><tr><td><code>NEXT_PUBLIC_SITE_URL</code></td><td><code>https://yourdomain.com</code></td><td>Canonical URLs, OpenGraph tags, and <code>sitemap.xml</code> fall back to default or localhost values.</td></tr><tr><td><code>AUTH_SECRET</code></td><td>Random 32+ character string</td><td>Session signing and CSRF validation throw errors when shorter than 32 characters.</td></tr><tr><td><code>STORAGE_DRIVER</code></td><td><code>local</code> or <code>r2</code></td><td>Controls whether uploaded images go to local disk or object storage like Cloudflare R2.</td></tr><tr><td><code>DATABASE_URL</code></td><td>External Postgres URL (e.g. Neon)</td><td>Embedded local databases like PGlite can reset across Git redeploys if storage is ephemeral.</td></tr></tbody></table>`;

const NEXT_SOURCES = `<h2>Sources</h2><ul><li><a href="https://nextjs.org/blog/next-16">Next.js 16 release notes</a> — Turbopack as the default bundler and the <code>--webpack</code> build flag.</li><li><a href="https://docs.hostinger.com/node.js/creating-an-app">Hostinger Node.js app documentation</a> — framework detection, build settings, and Git-based deploys.</li></ul>`;

function fixCursorBody(html: string): string {
  let out = html;
  // TL;DR: close the bold correctly, only key phrases bold.
  out = out.replace(
    /<(blockquote|p)>[\s\S]*?TL;DR[\s\S]*?<\/\1>/,
    "<blockquote><p><strong>TL;DR:</strong> Grok Build isn't a shutdown, it's a rename with a pricing twist. The $8 plan only includes Grok models. If you rely on Claude or GPT inside your editor, you're really comparing $30/month Grok Build Premium against $20/month Claude Code.</p></blockquote>",
  );
  // Mid-article pitch sentence out.
  out = out.replace(/\s*If you(?:'|\u2019)re building a mobile product[^<]*(?:<a[^>]*>[^<]*<\/a>)?[^<]*\./, "");
  // Final pitch paragraph out; post ends on the 7-day test line + sign-off.
  out = out.replace(/<p>[^<]*want it built with this level of care[\s\S]*?<\/p>/, "");
  // Bottom pitch paragraphs out (services/contact/projects links in prose form).
  out = out.replace(/<p>[^<]*<a href="(?:https:\/\/zaincodes\.tech)?\/(?:services\/|contact|projects)[^"]*"[^>]*>[\s\S]*?<\/p>/g, "");
  // Related service/contact links out (keep the related article link).
  out = out.replace(/<li>[^<]*<a href="\/services\/[^"]*"[^>]*>[\s\S]*?<\/li>/g, "");
  out = out.replace(/<li>[^<]*<a href="\/contact"[^>]*>[\s\S]*?<\/li>/g, "");
  out = out.replace(/<p>\s*Related:[\s\S]*?<\/p>/g, (m) =>
    m.includes("/services/") || m.includes("/contact") ? "" : m,
  );
  // Heading levels for plain-line sections.
  for (const h of ["A few risks worth watching in 2027", "Questions I keep getting", "My final word"]) {
    out = out.replace(new RegExp(`<p>\\s*(?:<strong>)?${h.replace(/[.*+?^${"{}"}()|[\]\\]/g, "\\$&")}(?:<\/strong>)?\\s*<\/p>`), `<h2>${h}</h2>`);
  }
  // Stay/switch lists: consistent plain bullets.
  out = out.replace(/<li>([\s\S]*?)<\/li>/g, (m, inner: string) =>
    `<li>${inner.replace(/<\/?strong>/g, "")}</li>`,
  );
  return out;
}

function fixNextBody(html: string): string {
  let out = html;
  out = out.replace(
    /<p>[\s\S]*?custom Next\.js web application[\s\S]*?<\/p>/,
    "<p>The fix that mattered was not one setting. It was treating Hostinger as its own target: Webpack for production builds, a clean branch root, external database and storage, and a start script that lets the host own the port. Do those four things and Next.js 16 deploys stop being a coin flip.</p>",
  );
  if (!/<table>[\s\S]*?NEXT_PUBLIC_SITE_URL/.test(out)) {
    out = out.replace(/<p>[^<]*Variable Recommended Value[\s\S]*?<\/p>/, ENV_TABLE);
  }
  if (!out.includes("<h2>Sources</h2>")) out = `${out}\n${NEXT_SOURCES}`;
  return out;
}


const CLAUDE_TITLE = "Claude Code 2x Usage Until Jan 3: Half-Rate Window, Reset Expired";
const CLAUDE_EXCERPT =
  "Anthropic counts Claude usage at half rate until January 3, 2027. The one-time free reset has expired — here is who qualified and how to use the remaining half-rate window.";

function fixClaudeBody(html: string): string {
  let out = html;
  if (!out.includes("the one-time free reset expired")) {
    out =
      "<p><strong>Update 28 December 2026:</strong> the one-time free reset expired on 25 December at 12:59pm PKT. Half-rate usage continues until 3 January 2027.</p>\n" +
      out;
  }
  out = out
    .replace(/most existing paid plans also get <strong>one free limit reset<\/strong>\. The catch is the reset: you have to use it by/g,
      "most existing paid plans also received <strong>one free limit reset</strong>, but that reset had to be used by")
    .replace(/or it disappears/g, "and has now expired")
    .replace(/that deadline is <strong>Friday, December 25 at 12:59pm PKT<\/strong> — lunchtime on Christmas Day, easy to miss if you only saw the Pacific date\. Here is exactly who qualifies, where the reset lives, and the smartest moment to press it\./g,
      "that deadline was <strong>Friday, December 25 at 12:59pm PKT</strong>. Here is exactly who qualifies for the half-rate window, who received the reset, and what still applies until January 3.")
    .replace(/<strong>Free reset:<\/strong> Plans that started before December 21 at 10am PT get one reset that clears five-hour and weekly usage\. Find it in <strong>Settings &gt; Usage<\/strong>\. Use it by December 24, 11:59pm PT \(December 25, 12:59pm PKT\)\./g,
      "<strong>Free reset (expired):</strong> Plans that started before December 21 at 10am PT received one reset that cleared five-hour and weekly usage. It had to be used by December 24, 11:59pm PT (December 25, 12:59pm PKT) and is no longer available.")
    .replace(/The Free Reset: Who Gets It and Where It Lives/g, "The Free Reset: Who Received It (Now Expired)")
    .replace(/It only goes to/g, "It only went to")
    .replace(/you get the half-rate usage but no reset/g, "you received the half-rate usage but no reset")
    .replace(/When Should You Press the Reset\?/g, "The Reset Deadline Has Passed")
    .replace(/How do I claim the free Claude limit reset\?/g, "Can I still claim the free Claude limit reset?")
    .replace(/Open Settings &gt; Usage on Claude web, desktop or mobile and use the reset listed there\. It is only available to plans that started, and seats added, before December 21, 2026 at 10am PT, and it expires on December 24 at 11:59pm PT — December 25 at 12:59pm Pakistan time\./g,
      "No. The reset was only available to plans that started, and seats added, before December 21, 2026 at 10am PT, and it expired on December 24 at 11:59pm PT — December 25 at 12:59pm Pakistan time. The half-rate usage window continues until January 3, 2027.")
    .replace(/The free reset, however, only goes to plans that started before the cutoff\./g,
      "The free reset, however, only went to plans that started before the cutoff, and it has now expired.")
    .replace(/Does the reset change my weekly reset day\?/g, "Did the reset change my weekly reset day?")
    .replace(/The reset clears your current five-hour and weekly usage, including Fable where it is included in your plan, but your usual reset times stay exactly where they were\./g,
      "The reset cleared the then-current five-hour and weekly usage, including Fable where it was included in the plan, but the usual reset times stayed exactly where they were.");
  // Drop the now-obsolete press-timing advice paragraphs if present in DB copy.
  out = out.replace(/<p>A practical plan for Claude Code users: run your heaviest tasks between now and January 3 while usage counts half, keep an eye on Settings &gt; Usage, and spend the reset[\s\S]*?<\/p>/,
    "<p>A practical plan for Claude Code users: run your heaviest tasks between now and January 3 while usage counts half, and keep an eye on Settings &gt; Usage so the return to normal counting on January 4 (Pakistan time) does not surprise you mid-task.</p>");
  return out;
}

function fixAndroidBody(html: string): string {
  return html
    .replace(/About 99% of Play apps/g, "Over 99% of Play apps")
    .replace(/auto-registered about <strong>99% of Play apps<\/strong>/g, "auto-registered <strong>over 99% of Play apps</strong>")
    .replace(/~99% auto-registered/g, "Over 99% auto-registered")
    .replace(/Checked against Google guidance and Dec 2026 coverage, 23 Dec 2026\./g, "Checked against official Google guidance, 27 Dec 2026.")
    .replace(/<li>Coverage checked 23 Dec 2026:[\s\S]*?<\/li>/g, "")
    .replace(/<p>Coverage checked 23 Dec 2026:[\s\S]*?<\/p>/g, "");
}

export function applyEditorialFixes<
  T extends {
    slug: string;
    title?: string | null;
    excerpt?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    bodyHtml?: string | null;
    updatedAt?: Date | string | null;
  },
>(post: T): T {
  const meta = META_DESCRIPTIONS[post.slug];
  if (!meta) return post;
  let bodyHtml = post.bodyHtml ?? undefined;
  if (bodyHtml && post.slug === "cursor-is-now-grok-build-claude-code-2027") bodyHtml = fixCursorBody(bodyHtml);
  if (bodyHtml && post.slug === "deploy-nextjs-16-on-hostinger-fix-turbopack") bodyHtml = fixNextBody(bodyHtml);
  if (bodyHtml && post.slug === "claude-code-2x-usage-free-reset-december-2026") bodyHtml = fixClaudeBody(bodyHtml);
  if (bodyHtml && post.slug === "android-developer-verification-2027-register-before-march-1") bodyHtml = fixAndroidBody(bodyHtml);
  const finishing =
    post.slug === "cursor-is-now-grok-build-claude-code-2027" ||
    post.slug === "claude-code-2x-usage-free-reset-december-2026" ||
    post.slug === "android-developer-verification-2027-register-before-march-1";
  const changedBody = finishing || post.slug === "deploy-nextjs-16-on-hostinger-fix-turbopack";
  const isClaude = post.slug === "claude-code-2x-usage-free-reset-december-2026";
  return {
    ...post,
    ...(isClaude && post.title !== undefined ? { title: CLAUDE_TITLE } : {}),
    ...(isClaude && post.excerpt !== undefined ? { excerpt: CLAUDE_EXCERPT } : {}),
    ...(isClaude && post.seoTitle !== undefined ? { seoTitle: "Claude Code 2x Usage Until Jan 3, 2027 — Half Rate" } : {}),
    seoDescription: meta,
    ...(bodyHtml !== undefined ? { bodyHtml } : {}),
    ...(changedBody ? { updatedAt: finishing ? FINISHING_FIX_DATE : EDITORIAL_FIX_DATE } : {}),
  };
}
