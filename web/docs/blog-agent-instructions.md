# AI agent instructions — zaincodes.tech blogs & site updates

For any AI agent (or human) writing blogs or updating zaincodes.tech.
Owner: Zain Saeed. Site: https://zaincodes.tech — Admin: https://zaincodes.tech/admin

## Golden rules

1. **Research first, write second.** Check current facts (dates, prices, versions,
   survey numbers) against live sources before drafting. Cite sources in the
   article (a short "Sources" list with real links). Never invent stats, prices,
   quotes, or product features.
2. **Free resources only.** No paid tools, stock, or APIs unless Zain approves.
   Images: generate or use free-license images; every upload is auto-compressed
   server-side (see Images below).
3. **Draft → approval → publish.** Show Zain the draft and get approval before
   publishing publicly, unless he explicitly says "publish kar do".
4. **No placeholders.** No lorem ipsum, no "[insert link]", no TODOs in a
   published post. If something is unknown, research it or leave it out.
5. **Humanized tone.** Write like a working developer explaining to peers:
   concrete examples, honest trade-offs, first-person where natural. No
   AI-sounding filler ("in today's fast-paced world", "delve", "unlock").

## Categories (use exactly these)

- AI Tools & Automation
- Developer Tutorials
- Mobile Development
- Technology Trends & Analysis
- Web & Full-Stack Development

Prefer filling empty/thin categories. One category per post; 3–6 tags.

## Article structure (viral + SEO + monetizable)

1. **Title**: clear search intent + a hook (question, number, or news angle).
   ≤ 70 characters where possible. No clickbait the article doesn't deliver.
2. **Slug**: short, hyphenated, keyword-led (e.g. `cursor-is-now-grok-build-claude-code-2027`).
   The editor auto-fills it from the title; shorten it manually.
3. **Opening (2–3 short paragraphs)**: the news/problem, why it matters now,
   what the reader will decide/learn. Keyword in the first 100 words.
4. **Body**: H2 sections every ~200–300 words, short paragraphs, lists and
   tables for comparisons (paste Markdown — tables convert automatically).
   Code blocks for tutorials. Link every claim that needs a source.
5. **Comparison/verdict section** where relevant: who should switch/stay,
   with prices/dates checked that week.
6. **Monetizable CTAs** (natural, not spammy):
   - Mid-article: one soft CTA to a related service (`/services`) or
     `/contact` ("Building something similar? …").
   - End: one clear CTA (contact/WhatsApp) + internal links to 2–3 related
     posts/categories. Use Ctrl/Cmd+K in the editor for real links.
7. **FAQ** (3–5 real questions) when search intent supports it.
8. **Sources** list at the end with publisher + date.
9. **Excerpt**: 1–2 sentences, ≤ 160 chars (auto-fills if left empty, but
   writing it yourself is better). **SEO title** ≤ 60 chars, **SEO
   description** 140–160 chars (also auto-fill if empty; never overwritten
   once typed).

## Images (always optimized)

- Cover: 16:9, drag-drop/paste/upload in the editor. **Alt text is mandatory**
  (describe the image, include the keyword naturally).
- The server auto-compresses every admin upload for free: blog covers are
  resized to max 1600px and converted to WebP (~quality 80), project images
  1920px, brand/profile 1024px; metadata is stripped. SVG and animated GIF
  are kept untouched. So upload the best quality you have — never pre-shrink
  to tiny sizes, and never hotlink heavy external images as covers.
- In-article images: same upload flow; keep each article light (cover + at
  most 2–3 supporting images unless a tutorial needs screenshots).

## Publishing flow (admin = instant live)

- Admin → Blog → New article. Paste Markdown directly or use **Import
  Markdown**. Ctrl/Cmd+K adds/edits links. Ctrl/Cmd+S saves a draft.
- Work through the **Publish checklist** (title, unique slug, category,
  cover, alt text, excerpt, body) — all green before publishing.
- **Publishing in admin goes live immediately** (database-backed, caches are
  revalidated automatically: homepage Latest articles, /blog, category,
  RSS, sitemap). No redeploy is needed for blogs, profile, projects, or
  services edited in admin.
- After publishing: verify the live URL, category page, and share buttons;
  give Zain a ready-to-post X/LinkedIn message with hashtags + live URL.

## Code & deployment (read before touching the repo)

- **Production is Hostinger** (hPanel auto-deploy), **not Vercel** (Vercel
  checks are previews only).
- Hostinger deploys the **`hostinger` branch** (app at repo root `./`,
  Node 22, `npm run build` = `next build --webpack`).
- **Unification:** `main`'s `web/` now contains the full production codebase
  (copied from the `hostinger` branch root, including PR #4 fixes), so `main`
  is the source of truth for code. Target flow once the sync workflow is
  enabled: push/merge to `main` → CI (`.github/workflows/ci.yml`) passes →
  sync workflow subtree-splits `web/` onto the `hostinger` branch →
  Hostinger hPanel auto-deploy publishes it. All free (GitHub Actions +
  Hostinger auto-deploy).
- **Until that sync workflow is enabled, a merge to `main` does NOT deploy.**
  Production still comes only from the `hostinger` branch, so keep the
  divergence warning in mind: do not hand-edit `hostinger` and `main`
  separately, or they will drift again. Admin content (blogs, profile,
  projects, services) is database-backed and goes live instantly either way,
  with no redeploy.
- CI (GitHub Actions, free) must pass before merge: lint, typecheck, tests,
  production build. Never merge red CI into `main` or `hostinger`.
  CI env `NEXT_PUBLIC_SITE_URL` must be `https://www.zaincodes.tech`.
- Preserve production-only things: `content/` Markdown pipeline,
  `scripts/hostinger:*` / `sync:blogs` / `validate:blogs`, public assets,
  monetization (AdSense) helpers, and the build/start scripts.
- Secrets live in Hostinger env vars / admin settings — never commit them.
