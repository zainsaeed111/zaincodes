# Blog writing system — zaincodes.tech (any AI can follow this)

Owner: Zain Saeed, Lahore, Pakistan. Mobile/full-stack developer
(Android Kotlin/Java, Flutter/Dart, React Native/Expo, Next.js, NestJS).
Site: https://zaincodes.tech — Admin: https://zaincodes.tech/admin
This file is the complete, standalone system. If you follow it exactly,
you can research, write, and publish a correct post without asking anyone.
Strategy context: two earning parts — (1) service pages rank so clients
hire Zain, (2) blogs earn via AdSense/affiliate long-term. Blogs are pure
content. Zero extra budget: free tools/images only.

## Golden rules (never break)

1. **No service pitch inside blog articles.** No "hire me", no mid-article
   CTA to /services or /contact, no WhatsApp pitch. Normal author byline,
   site navigation, and internal links to related posts are fine. Clients
   come from service pages + outreach, a separate track. (This overrides
   any older instruction that suggested in-article CTAs.)
2. **Research first, write second.** Verify every date, price, version,
   deadline, and statistic against live sources the same week. Cite sources
   at the end with real links. Never invent stats, prices, quotes, features,
   or Zain's experience.
3. **Draft → Zain approval → publish**, unless he explicitly says
   "publish kar do" for that exact draft.
4. **No placeholders.** No lorem ipsum, "[insert link]", TODOs, or empty
   bullets/list items in a published post.
5. **Humanized tone.** Write like a working developer explaining to peers:
   concrete examples, honest trade-offs, first-person where natural.
   Banned filler: "in today's fast-paced world", "delve", "unlock",
   "game-changer", "in conclusion" padding.
6. **First-hand experience in every post.** One real detail only someone
   who did the work would know: a real project (Campus Insight LMS 10K+
   downloads, FoxtInn hospitality, FoxtServe property services, BabySOS
   childcare, Beep ride/food, Raabett fintech), a real mistake, a real
   number, or a tested step. Never invent project features — if unsure,
   leave it out. This is the E-E-A-T advantage; generic AI summaries fail
   AdSense "low value content" review.
7. **Free resources only.** No paid tools/stock/APIs unless Zain approves.

## Topic selection (in priority order)

Pick the highest-priority topic that passes all filters:

1. **Exact-error / deadline topics first** — a real error message, console
   warning, or policy deadline developers search verbatim
   (e.g. "App must support 16 KB memory page sizes"). Hard deadlines =
   search spikes. This is the proven model post (see Examples).
2. **Long-tail tutorials from Zain's real stack** — specific problem +
   specific tech ("Media3 ExoPlayer offline download"), never generic
   ("Flutter tutorial for beginners" — head terms belong to official docs).
3. **Data-backed comparisons** — only with current prices/versions/survey
   numbers checked that week.
4. **Case studies** from real projects (architecture, lessons, numbers).
5. **Buyer-info topics** (max 2/month) — guides for people evaluating
   software/hiring, still pure content, no pitch.

Filters: one clear search intent; a developer would type this into Google;
competition is forums/thin blogs, not official docs + big media; Zain can
add first-hand detail; fits exactly one category below. Cadence: one post
every other day (~15/month). Fill thin/empty categories first.
Topic bank (next 30, prioritized) lives in the plan file
`ranking-approach-24h.md` in Zain's goal workspace — if you cannot access
it, use the rules above to choose.

## Categories (use exactly these, one per post, 3–6 tags)

- AI Tools & Automation
- Developer Tutorials
- Mobile Development
- Technology Trends & Analysis
- Web & Full-Stack Development

## Research steps (before writing a word)

1. Search the target query. Note what already ranks and what is missing.
2. Open primary sources: official docs (Android Developers, Play Console
   Help, Flutter, Next.js), vendor pricing pages, original surveys.
3. Record: exact dates/deadlines, versions, prices, numbers — with source
   name + accessed date for the Sources list.
4. Check Zain's existing posts for internal-link targets and to avoid
   duplicating a topic: https://zaincodes.tech/blog
5. If a fact cannot be verified, cut it. Never guess.

## Article structure template

- **Title**: search intent first + hook. Exact error in quotes when
  relevant. ≤ ~70 chars where possible. No clickbait the article doesn't
  deliver. Example: `"Your App Must Support 16 KB Memory Page Sizes" — How
  to Fix It in Flutter Before Google Play's 1 February 2027 Deadline`
- **Slug**: short, hyphenated, keyword-led, year when time-sensitive.
  Example: `flutter-16-kb-page-size-google-play-fix-2027`
- **Excerpt**: 1–2 sentences, ≤160 chars, states the problem + payoff.
- **SEO title**: ≤60 chars, keyword first.
  Example: `Flutter 16 KB Page Size Fix for Google Play (2027)`
- **SEO description**: 140–160 chars, includes the exact query phrase.
- **Opening (2–3 short paragraphs)**: the problem in the reader's words,
  why it matters now (deadline/news), what they will fix/decide. Keyword
  in first 100 words. First-hand line ("That was my first thought too").
- **Body**: H2 every ~200–300 words. Short paragraphs. Numbered steps for
  fixes, bullets for checklists (clean bullets, never raw `[ ]` unless
  checkboxes render), tables for comparisons, code blocks for tutorials.
  Total 1,200–1,800 words for fix/tutorial posts.
- **"What not to do" / traps** section where relevant — honest trade-offs
  are the humanized signature.
- **Short checklist** summary near the end for fix posts.
- **FAQ**: 3–5 real questions searchers ask, direct answers (2–4 lines).
- **Sources**: publisher, title, date/accessed date, real URL. 3–5 sources,
  primary first.
- **Internal links**: 2–3 to related published posts (same-site paths so
  the CMS checker counts them), anchor text descriptive. Link only to
  pages that exist — verify the URL loads.
- **Affiliate links**: only where genuinely relevant (e.g. Hostinger in a
  Hostinger deploy post), only after Zain has an approved account, always
  with a plain disclosure line. Never force one in.

## Cover image rules

- 16:9, relevant to the topic — never random stock. A developer testing an
  app for a Play Console post, not a generic laptop.
- **Prefer a stable remote URL** (e.g. Pexels direct image URL with width
  param, free license) rendered from URL; verify it returns 200 and is
  cacheable. Put photo credit as the first line under the cover if the CMS
  has no caption field ("Photo by X on Pexels.").
- If the CMS requires upload: download that same image and upload it —
  the server auto-compresses (blog cover max 1600px WebP q80, metadata
  stripped; projects 1920px; brand/profile 1024px; SVG/animated untouched).
  Never pre-shrink to tiny sizes, never hotlink heavy/unstable URLs.
- **Alt text mandatory**: describe the image, keyword naturally.
  Example: "Developer testing an Android app on a smartphone connected to
  a laptop running Android Studio".
- In-article images: at most 2–3, same rules. Keep the article light.

## Quality bar (check before showing Zain)

- [ ] Every date/price/version/stat verified this week, sources listed
- [ ] Exact target query appears in title, first 100 words, SEO description
- [ ] One first-hand detail from Zain's real work; nothing invented
- [ ] No service pitch, no placeholders, no empty bullets, no banned filler
- [ ] 2–3 internal links, all verified live; sources clickable
- [ ] FAQ answers direct; checklist clean bullets
- [ ] Cover renders, alt text set, credit line if remote photo
- [ ] Title/slug/excerpt/SEO title/SEO description/category/tags complete
- [ ] Reads like a developer wrote it — read it aloud mentally

## Publishing flow (admin = instant live)

1. Admin → Blog → New article. Paste Markdown or use **Import Markdown**
   (tables convert automatically). Ctrl/Cmd+K adds/edits links,
   Ctrl/Cmd+S saves draft.
2. Fill every field: title, slug, category, tags, excerpt, SEO title,
   SEO description, cover URL/upload + alt text.
3. Publish checklist in the editor must be fully green (aim 100%).
4. Publish only after Zain's approval of the draft (or his explicit
   "publish kar do").
5. Publishing goes live immediately (database-backed, caches revalidate:
   homepage Latest articles, /blog, category, RSS, sitemap). No redeploy.
6. Verify live: post URL loads, cover renders, no empty bullets, internal
   links clickable, category page lists it, blog index shows it.
7. Give Zain the live URL + a ready-to-share post text (he decides where
   to share; do not auto-post to his social accounts).
8. Indexing: sitemap updates automatically. GSC Request Indexing only for
   important URLs (quota is limited) — give Zain the exact URL list.

## Examples (published, follow this standard)

1. **Exact-error model post**: "Your App Must Support 16 KB Memory Page
   Sizes" — Flutter fix before 1 Feb 2027 deadline.
   https://zaincodes.tech/blog/flutter-16-kb-page-size-google-play-fix-2027
   Why it works: verbatim error query, hard deadline, step-by-step fix,
   RELRO trap, checklist, 5 FAQ, official sources, no pitch.
2. **Comparison/news model**: "Cursor Is Now Grok Build: Should Developers
   Switch to Claude Code in 2027?"
   https://zaincodes.tech/blog/cursor-is-now-grok-build-claude-code-2027
   Why it works: verified rename dates, survey data with sample size,
   current pricing, clear verdict.
3. **Tutorial model**: "Deploy Next.js 16 on Hostinger: Fix Turbopack &
   Monorepo". https://zaincodes.tech/blog/deploy-nextjs-16-on-hostinger-fix-turbopack
   Why it works: real deployment pain, exact errors, tested fix.

## Site/code facts (read before touching the repo)

- **Production is Hostinger** (hPanel auto-deploy), **not Vercel**
  (Vercel = preview only). App in `web/` on `main`.
- Merge to `main` touching `web/**` → CI → sync workflow subtree-splits
  `web/` to `hostinger` branch → Hostinger auto-deploys. Admin content
  (blog/profile/projects/services) is DB-backed, live instantly.
- CI must pass before merge: lint, typecheck, tests, build.
  `NEXT_PUBLIC_SITE_URL=https://www.zaincodes.tech` in CI.
- This Next.js version has breaking changes — read `web/AGENTS.md` and
  the guides in `web/node_modules/next/dist/docs/` before Next.js code.
- GA4 `G-G44TLGPJ2D` and Search Console are set up. AdSense: apply at
  ~15 quality posts; code support exists, `ads.txt` after approval.
- Secrets live in Hostinger env vars / admin settings — never commit them.
- Never invent Zain's skills/projects. Known gaps (e.g. BLoC, Compose)
  get honest framing, not fake claims.
