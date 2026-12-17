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
- **CI (`.github/workflows/ci-hostinger.yml`)** runs on pushes/PRs to
  `hostinger`: `npm ci` → lint → typecheck → unit tests → production build,
  with dummy CI-only env and a throwaway local database. It never deploys;
  merging into `hostinger` is what triggers Hostinger auto-deploy.
- `main` (app under `web/`) has diverged from production — do not sync it over
  `hostinger`. See [blog-agent-instructions.md](blog-agent-instructions.md).

Run the same checks locally (repo root on the `hostinger` branch):

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```
