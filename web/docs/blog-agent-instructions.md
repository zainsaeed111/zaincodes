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

## Mandatory 7-step blog pipeline (Zain, 2026-12-24 — every blog, no step skipped)

Every blog runs through all seven steps in order (Steps 1–6 before publishing, Step 7 after publishing), each owned by a named
agent role. The manager (Muse) assigns the roles, reviews each step's
output before the next step starts, and ticks the checklist at the end of
this section for every post. If any step was missed or done weakly, add it
before the final draft goes to Zain — never publish around a missing step.
At every step ask: "Will this help Google AdSense approve this site and
help the blog earn?" The end result is earning through AdSense/affiliate,
not just publishing a post. No step may promise approval or income; Google
decides, the pipeline's job is to remove every rejectable reason.

### Step 1 — Topic Research Agent (proper keyword research, mandatory)

No topic is final without data. Choosing a topic by guess is banned.
Every topic needs this research first (Zain, 2026-12-24):

- **Google Trends check.** Look at the trend graph: rising, stable or
  falling. Note related queries and rising searches. A one-day spike
  alone is not enough.
- **Keyword research with free tools.** Ubersuggest, Google Keyword
  Planner, Google search suggestions (autocomplete), People Also Ask,
  and related searches. Record search volume, difficulty and search
  intent for every candidate keyword. Tool numbers are not exact
  truth, but they are mandatory for relative comparison.
- **Competitor analysis.** Read the posts ranking for the target query:
  length, structure, what is missing, where Zain's real experience can
  beat them. If the top results are strong authority sites and our
  angle is not clearly different, drop the topic.
- **Evergreen + trending mixture analysis.** Score every topic on both
  halves: trending proof (why demand exists now — deadline, news,
  rollout) and evergreen proof (why searches continue after the news
  day — checklist, guide, error-fix value). Write both proofs with
  data in the brief. Trending-only with weak evergreen value is
  rejected, or rescored after adding an evergreen angle.
- Topic must relate to our categories only (below). No random trending
  topic outside the site's subject, however big it looks.
- Prove site lift: why this post lifts the whole site (internal links,
  category depth), and that it does not target a wrong-audience query
  (e.g. client-product navigational searches).
- Prefer exact-error/deadline and long-tail topics Zain can add real
  experience to. Not course/tutorial style unless Zain asks.
- Output: topic brief — target query, supporting long-tail queries,
  volume/difficulty/intent data, Trends proof, evergreen proof,
  competitor gap, topic score, category, primary sources,
  internal-link targets, Zain-experience angle. Step 2 does not start
  without this brief.

### Step 2 — Writing Agent

- Add Zain's real experience (20–30% of the post): what he actually
  built, tried, broke, or measured. Use his notes/voice notes when given;
  never invent experience, projects, skills, or numbers.
- No random text. Think about every word and every paragraph: each
  paragraph earns its place, answers the search intent, or adds proof.
- Apply blogging + SEO skill together: search intent, headings, internal
  links, meta, sources — written the human way, like an experienced
  blogger/content writer who is also a working developer.
- Vary the structure per post. Do NOT copy-paste the same style/template
  (same TL;DR/table/FAQ shape) into every article; the shape follows the
  topic. Repeated identical structure reads as AI-drafted.
- No service pitch inside the article (Golden rule 1).

### Step 3 — AI Detection Reduction Agent (humanizer)

- **Mandatory: use the `humanizer` skill** (`~/workspace/custom-skills/humanizer/SKILL.md`,
  source https://github.com/blader/humanizer, v5.0.2) on every blog.
  Read it and rewrite by its rules; this step is never a name-only tick.
  Zain ordered this on 2026-12-24 after a draft scored 100% AI on GPTZero.
- Reduce AI-detection signals without compromising quality or facts:
  vary sentence length and rhythm, cut filler and banned phrases, replace
  generic claims with concrete detail, keep Zain's voice and opinions.
- Humanizing never changes verified dates/prices/versions and never adds
  invented experience. If a sentence only sounds human by becoming vague,
  rewrite it with a real detail instead.
- Read the draft aloud mentally; anything no developer would say gets cut
  or rewritten.

### Step 4 — Quality Management Agent

- Re-read the full blog after Steps 1–3 and optimize it, considering all
  previous steps together (topic fit, experience, human tone, SEO).
- Improve, do not strip: removing sections to "fix" quality is banned if
  it drops value. Use previous experience and skills from earlier posts —
  what worked, what ranked, what readers clicked.
- Check: facts/sources, structure order, internal links live, cover +
  alt text, excerpt/SEO fields, no placeholders, no empty bullets,
  article UI clean, page stays light.

### Step 5 — SEO Optimization Agent

- Keyword: one primary query + supporting long-tail queries from Step 1
  research; keyword in title, slug, first 100 words, one H2, SEO
  description — naturally, never stuffed.
- Title/meta: SEO title ≤60 chars, description 140–160 chars, excerpt
  ≤160 chars, Open Graph/Twitter fields filled, canonical non-www.
- Headings: one H1 (title), H2 every ~200–300 words, descriptive H3s;
  heading order clean, no skipped levels for styling.
- Internal links: 2–3 related published posts + category link, descriptive
  anchors, all URLs verified live; add a link FROM an older related post
  TO the new post when it genuinely helps readers.
- Schema: Article/BlogPosting structured data correct (author, dates,
  image); FAQ schema only when real FAQs exist in the article.
- Images: topic-specific cover, alt text with keyword naturally, light
  file weight; in-article images only where they add proof.
- Open-source SEO tooling (researched 2026-12-24, verified on GitHub):
  - **OpenSEO** — https://github.com/every-app/open-seo (MIT) — best
    all-in-one open-source SEO platform: keyword research, rank tracking,
    backlinks, site audits, MCP server for AI agents. Caveat: full data
    needs a paid DataForSEO key, so use only free parts unless Zain
    approves spend (Golden rule: free resources only).
  - **Lighthouse** — https://github.com/GoogleChrome/lighthouse
    (Apache-2.0) — Google's free page audit: performance, accessibility,
    SEO basics. Run on the draft/live URL before calling a post done.
  - **SEOnaut** — https://github.com/StJudeWasHere/seonaut (MIT) — free
    self-hosted site crawler/audit: broken links, missing/duplicate meta,
    heading issues. Use for site-wide technical checks.
  - **SerpBear** — https://github.com/towfiqi/serpbear — open-source rank
    tracker for Step 7; needs a SERP API/proxies, so Search Console is
    the free default until Zain approves otherwise.

### Step 6 — Google AdSense Gate Agent (+ Issue Resolver)

- Read the current Google AdSense program policies and eligibility
  conditions before finalizing (policies change; recheck at application
  time, do not rely on memory).
- Must conditions in every blog/site state before it counts toward
  approval: original high-quality content with Zain's own contribution
  (not copied, scraped, spun, or auto-generated filler); no low-value or
  thin pages; no copyrighted text/images without rights; no prohibited
  or restricted content; no invalid traffic, no encouraging ad clicks,
  no clicking own ads; privacy policy disclosing Google/third-party
  cookies and ads opt-out; About/Contact pages real and reachable; no
  empty category/tag pages or broken links; ads only in placements Zain
  approved (blog pages, not homepage/services conversion surfaces).
- The post must not look AI-based or rejectable: if Step 5 finds an
  issue, the Issue Resolver fixes that issue using the previous steps'
  skills and experience — improve the blog in the proper way, do not
  rewrite it from scratch and do not delete its value.
- Site-level gate before applying: audit every indexable page, confirm
  ownership/HTML access and 18+ applicant, quality posts built up
  (~15-post plan; stricter quality gate always applies), then Zain
  decides on applying. Approval is Google's decision — never guaranteed.


### Step 7 — Ranking Agent (after publishing, mandatory)

- Indexing: post in sitemap, canonical correct, no noindex; GSC Request
  Indexing for important posts (quota-aware), exact URL given to Zain if
  his login is needed.
- Distribution/backlinks: share where Zain approves (dev.to/Hashnode/X
  drafts prepared for him; never auto-post to his accounts, LinkedIn on
  hold until he lifts it). Earn links with genuinely useful content and
  internal linking — never paid/spam backlinks.
- Search Console monitoring: track queries, impressions, clicks, average
  position per post weekly; date every number, never present stale data
  as fresh. Watch wrong-audience query share (e.g. Campus Insight student
  queries) — it must fall as blog queries grow.
- Rank tracking + improve: posts with impressions but low clicks get
  title/meta improvement; posts stuck at position 8–20 get content
  strengthening (more first-hand detail, better internal links) via
  Steps 2–5 again — improve, do not rewrite from scratch.
- Report to Zain: what ranked, what moved, what will be improved next —
  real numbers only, zero stated as zero.

### Per-blog checklist (tick every box, every post)

- [ ] Step 1: topic brief done with data — Google Trends checked,
      keyword volume/difficulty/intent recorded (free tools),
      competitor gap named, evergreen + trending mixture scored,
      category-related; no topic final without this data
- [ ] Step 2: Zain's real experience added (20–30%), no random text,
      structure varied, blogging + SEO applied, no service pitch
- [ ] Step 3: humanized with the `humanizer` skill — AI signals reduced, quality/facts intact,
      reads like Zain wrote it
- [ ] Step 4: quality re-read done — optimized without removing value,
      previous steps/experience considered, all fields/links/cover set
- [ ] Step 5: SEO done — keyword, title/meta, headings, internal links,
      schema, cover/alt; Lighthouse checked
- [ ] Step 6: AdSense gate passed — original, not rejectable, policies
      rechecked, issues resolved by improving (not rewriting)
- [ ] Zain approved the final draft before publishing
- [ ] Step 7: ranking loop running — indexing requested, distribution
      prepared, GSC queries/position tracked weekly, improvements queued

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

Filters: trending AND evergreen together (Step 1 proof required); one clear search intent; a developer would type this into Google;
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
  `NEXT_PUBLIC_SITE_URL=https://zaincodes.tech` in CI.
- This Next.js version has breaking changes — read `web/AGENTS.md` and
  the guides in `web/node_modules/next/dist/docs/` before Next.js code.
- GA4 `G-G44TLGPJ2D` and Search Console are set up. AdSense: apply at
  ~15 quality posts; code support exists, `ads.txt` after approval.
- Secrets live in Hostinger env vars / admin settings — never commit them.
- Never invent Zain's skills/projects. Known gaps (e.g. BLoC, Compose)
  get honest framing, not fake claims.
