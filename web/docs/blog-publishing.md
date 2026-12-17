# Publishing a blog post (manual, easy way)

Everything happens in the admin: **https://zaincodes.tech/admin → Blog → New article**.

## Step by step

1. **Title** — type it. The slug auto-fills from the title until you edit the slug yourself
   (use **Use title** to regenerate it). Slugs may contain hyphens, e.g. `my-new-article`.
2. **Body** — any of these work:
   - Type directly and use the toolbar (Bold, H2/H3, lists, Quote, Code, Table, Image).
   - **Paste Markdown** (from ChatGPT, notes, anywhere) straight into the editor —
     headings, bold, links, lists, tables and code are converted automatically.
   - Or click **Import Markdown**, paste, then *Insert at cursor* or *Replace body*.
   - **Links:** select text and press **Ctrl/Cmd+K** (or the Link button), paste a URL
     (`https://…` or an internal path like `/contact`), Apply. Select a link and press
     Ctrl/Cmd+K again to edit or remove it.
3. **Cover image** — drag & drop onto the Featured image box, paste an image (Ctrl+V),
   upload, or paste an image URL. Always add **alt text**. Uploads are
   auto-compressed server-side (max 1600px, WebP) — upload full quality.
4. **Category + tags** — pick a category; tags are comma-separated.
5. **Excerpt / SEO fields** — optional. Leave them empty and they auto-fill from the
   title/article on save. Anything you type yourself is never overwritten.
6. **Check the Publish checklist** (right side): title, unique slug, category, cover,
   alt text, excerpt, body.
7. **Save & publish.** `Ctrl/Cmd+S` saves a draft anytime. Existing posts autosave a few
   seconds after edits; use **Preview** to see the article before publishing.
   To schedule, set Status = `scheduled` and pick a date.

Empty categories show a "Coming soon" page (not a 404) and stay out of Google/sitemap
until they have a published article.

## CI/CD flow

- **Admin content is instant**: blogs, profile, projects and services edited in
  `/admin` are database-backed and go live immediately (caches revalidate
  automatically). No redeploy needed.
- **Production code** is deployed by **Hostinger** (hPanel auto-deploy) from
  the **`hostinger` branch** (app at repo root). Vercel checks are previews only.
- **Unification:** `main`'s `web/` now holds the full production codebase, so
  `main` is the source of truth. Once the sync workflow is enabled, the flow
  is: merge to `main` → CI passes → sync workflow subtree-splits `web/` onto
  `hostinger` → Hostinger auto-deploy goes live. Until sync is enabled, a
  `main` merge does **not** deploy — production still comes from `hostinger`
  only, so don't edit the two branches separately.
- **CI** runs `npm ci` → lint → typecheck → unit tests → production build,
  with dummy CI-only env (`NEXT_PUBLIC_SITE_URL=https://www.zaincodes.tech`)
  and a throwaway local database. It never deploys by itself.
  See [blog-agent-instructions.md](blog-agent-instructions.md).

Run the same checks locally (in `web/` on `main`):

```bash
cd web
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

## Media durability (uploads survive redeploys)

Hostinger redeploys replace the app directory, so files under
`<app>/.data/uploads` are wiped on every deploy. Uploads therefore also
keep a durable copy of their compressed bytes in the database
(`media_assets.data`, images/PDFs up to 8 MB; videos excluded), and
`/api/media/...` serves local disk first, then the DB copy, with
`Cache-Control: public, max-age=31536000, immutable` so browsers/CDN
cache each file for a year and Neon compute rarely wakes. A missing file
returns a 404 placeholder image (short cache), never an INTERNAL error.

Optional belt-and-braces: set `STORAGE_LOCAL_DIR` in hPanel environment
variables to an absolute path outside the deploy directory, e.g.
`/home/<hostinger-user>/zaincodes-uploads`, so local files (including
videos) also persist across redeploys. No env change is required for
blog/project/brand images or the resume PDF.
