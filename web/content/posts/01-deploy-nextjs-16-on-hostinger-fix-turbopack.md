---
title: Deploy Next.js 16 on Hostinger: Fix Turbopack & Monorepo
slug: deploy-nextjs-16-on-hostinger-fix-turbopack
category: web-full-stack-development
tags: Next.js 16, Hostinger, Turbopack, Webpack, Node.js
seoTitle: Deploy Next.js 16 on Hostinger (Fix Turbopack Crash)
seoDescription: Fix Next.js 16 Turbopack CSS build panics on Hostinger Node.js hosting, split a monorepo cleanly, and configure production env vars.
excerpt: A production-tested guide to deploying Next.js 16 on Hostinger Node.js hosting—fixing the Turbopack globals.css panic, monorepo root errors, and env setup.
featuredImageUrl: /blog/nextjs-16-hostinger-cover.svg
featuredImageAlt: Next.js 16 Webpack build, Git subtree hostinger branch, and Hostinger Node.js 22 deployment diagram
authorName: Zain Saeed
authorBio: Software Engineer specializing in mobile apps (Flutter & Android Kotlin), full-stack web admin backends, and micro-SaaS products.
status: published
publishedAt: 2026-12-16
---

If you try to deploy a Next.js 16 app on Hostinger Node.js hosting, your build will often pass `npm install` and then crash halfway through compilation with a Turbopack panic on `globals.css`. I hit this exact failure while shipping [my own Next.js 16 portfolio and CMS](/projects) to Hostinger—and fixing it required changing how the build compiler runs, how the Git branch is structured, and how environment variables are wired.

Here is the exact build error, why Hostinger's container triggers it, and the step-by-step setup that gets a Next.js 16 app live with zero build crashes.

## The Exact Next.js 16 Turbopack Error on Hostinger

In Next.js 16, `next build` uses Turbopack by default instead of Webpack. On a local laptop or Vercel, Turbopack compiles PostCSS and Tailwind CSS v4 without complaints. On Hostinger's Node.js build containers, however, Turbopack's Rust compiler spawns a child Node process to evaluate CSS loaders over IPC—and that worker frequently exits before Turbopack can attach to it:

```text
FATAL: An unexpected Turbopack error occurred.
Error [TurbopackInternalError]: Failed to write app endpoint /page

Caused by:
- [project]/src/app/globals.css [app-client] (css)
- creating new process
- node process exited before we could connect to it with exit status: 0
```

If you see `node process exited before we could connect to it with exit status: 0` tied to `@tailwindcss/postcss` or `globals.css`, retrying the deploy will not fix it. Hostinger's build environment hits system/GLIBC and child-process limits when Turbopack tries to spin up external loader workers.

## Fix 1: Switch Production Builds to Webpack (Recommended)

The cleanest, most reliable fix for Next.js 16.3+ and 16.5.x on Hostinger is to keep Turbopack for fast local development while switching the production `build` script to Webpack. Next.js 16 ships with the `--webpack` CLI flag built in, and Webpack processes PostCSS inside the main build lifecycle without spawning Turbopack's fragile IPC child process.

Update your `package.json`:

```json
{
  "engines": {
    "node": ">=20.0.0 <25.0.0"
  },
  "scripts": {
    "dev": "next dev --turbopack -p 3001",
    "build": "next build --webpack",
    "start": "next start"
  }
}
```

Two details matter here:

- **Pin Node.js via `engines`:** Next.js 16 requires Node.js 20 or newer. Setting `>=20.0.0 <25.0.0` and selecting Node `22.x` in Hostinger's build settings prevents runtime mismatches.
- **Keep `next start` without a hardcoded port:** Never hardcode `-p 3001` in your production `start` script. Hostinger injects its own port binding at runtime—hardcoding a custom port can cause health checks to fail after a green build.

If you specifically need to keep Turbopack enabled on Next.js 16.3.0+, an alternative is setting `turbopackPluginRuntimeStrategy: "workerThreads"` inside `experimental` in `next.config.ts`. In practice, `next build --webpack` proved far more predictable on shared Node.js build containers and compiled cleanly across static and dynamic App Router routes.

## Fix 2: Stop Hostinger from Importing the Wrong App in a Monorepo

Many developers keep their Next.js app inside a `/web` subfolder while keeping legacy files or docs at the repository root. Vercel lets you set a custom Root Directory in the UI and handles that cleanly. Hostinger's GitHub Node.js importer, by contrast, expects `package.json` at the repository root `/`—and if an older `package.json` sits at `/` (for example, an old Create React App or workspace root), Hostinger auto-detects the wrong framework preset.

Instead of breaking your main branch layout for Vercel or CI pipelines, use `git subtree split` to maintain a dedicated `hostinger` branch where `/web` sits cleanly at `/`:

```bash
git subtree split --prefix=web HEAD
git branch -f hostinger <split-sha>
git push origin hostinger --force
```

You can automate this in a 20-line Node script (`npm run hostinger:sync`) so your `main` branch keeps the monorepo structure while your `hostinger` branch always exposes a clean Next.js root. When configuring the Hostinger Web App:

- **Framework preset:** Next.js
- **Branch:** `hostinger`
- **Root directory:** `./`
- **Node version:** `22.x`
- **Runtime:** `Node.js`

## Fix 3: Required Environment Variables and Database Gotchas

A build can pass completely and still crash on the first login or API request if required runtime variables are missing. Before triggering your first deploy on Hostinger, verify these environment variables in your dashboard:

| Variable | Recommended Value | Why It Breaks If Missing |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` | Canonical URLs, OpenGraph tags, and `sitemap.xml` fall back to default or localhost values. |
| `AUTH_SECRET` | Random 32+ character string | Session signing and CSRF validation throw errors when shorter than 32 characters. |
| `STORAGE_DRIVER` | `local` or `r2` | Controls whether uploaded images go to local disk or object storage like Cloudflare R2. |
| `DATABASE_URL` | External Postgres URL (e.g. Neon) | Embedded local databases like PGlite can reset across Git redeploys if storage is ephemeral. |

**Crucial durability warning:** If your Next.js app includes an admin CMS, blog posts, or user-uploaded media, do not rely on local filesystem storage (`.data/pglite` or `public/uploads`) long-term on a Git-deployed Node container. Connect a free-tier external Postgres database like Neon via `DATABASE_URL` and object storage like Cloudflare R2 so your content survives every redeploy.

## Connecting an External Domain to Hostinger Without Downtime

If your domain is registered at another provider (or previously pointed to Vercel), Hostinger initially provisions your Node.js app alongside a temporary preview domain. To move your production domain over cleanly:

1. **Verify the build first:** Confirm your latest commit shows `Completed` in Hostinger's Deployments tab and patch any security advisories before switching traffic.
2. **Delete conflicting placeholder slots:** If you previously created an empty PHP site under that domain, Hostinger will move the old empty slot to a temporary domain when you attach your domain to the new Node.js Web App.
3. **Update Nameservers:** In your domain registrar's DNS panel, replace old nameservers with Hostinger's two custom nameservers (for example, `orbit.dns-parking.com` and `horizon.dns-parking.com`), remove any leftover 3rd/4th slots, and click **I've updated Nameservers** in Hostinger.
4. **Wait for SSL and A-record propagation:** Nameserver switches usually propagate within 10–30 minutes (occasionally up to a few hours), after which Hostinger provisions HTTPS automatically.

## When Should You Use Hostinger vs. Vercel or Cloudflare?

Hosting choices come with real trade-offs. Hostinger Node.js Web Apps work well if you already pay for a hosting plan, want predictable flat monthly pricing without surprise bandwidth bills, and want your domain, email, and Node runtime under one dashboard. However, if you want zero-config Turbopack builds, automatic preview URLs per pull request, and instant global edge caching out of the box, Vercel or Cloudflare Workers (via OpenNext) remain smoother developer workflows.

That is why structuring your app cleanly—standard `next start` for Node hosts, `DATABASE_URL` for portable Postgres, and S3/R2-compatible storage—is worth the extra hour upfront. You never get locked into a single host.

The fix that mattered was not one setting. It was treating Hostinger as its own target: Webpack for production builds, a clean branch root, external database and storage, and a start script that lets the host own the port. Do those four things and Next.js 16 deploys stop being a coin flip.

## Sources

- [Next.js 16 release notes](https://nextjs.org/blog/next-16) — Turbopack as the default bundler and the `--webpack` build flag.
- [Hostinger Node.js app documentation](https://docs.hostinger.com/node.js/creating-an-app) — framework detection, build settings, and Git-based deploys.


Related: [Google Play's February 2027 deadlines](/blog/google-play-february-2027-deadlines-checklist) and [more about Zain Saeed](/about).
