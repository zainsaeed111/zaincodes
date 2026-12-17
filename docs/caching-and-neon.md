# Caching and Neon free-tier compute

Production DB is Neon (free plan: 100 CU-hours/project/month, scale-to-zero
after 5 idle minutes). Every DB query wakes compute, so public traffic must
not query the DB per request.

## How it works
- Public reads (home content, projects, services, blog, monetization, SEO)
  are wrapped in `unstable_cache` (`src/lib/cache.ts`) with tags and a
  1-hour safety-net TTL. Public pages use ISR (`revalidate = 3600`).
- Admin mutations invalidate tags with `expire: 0` plus `revalidatePath`
  (`src/lib/cms-revalidate.ts`, `src/lib/blog/revalidate.ts`), so
  publishing from /admin is still instant-live with no redeploy.
- `/api/health` and `/api/cron/keep-alive` never touch the DB. Do not add
  DB health checks, keep-alive crons, or uptime monitors that hit DB-backed
  pages frequently — they keep Neon awake and burn the allowance.
- Scheduled blog posts become visible via the live-status filter when the
  blog cache refreshes (hourly, or immediately on any blog mutation);
  the status flip happens when admin opens the blog list.

## Neon console recommendations (manual, free)
- Cap compute autoscaling max at 0.25 CU for this site (plenty for a
  portfolio/blog; allowance lasts ~4x longer than at 1 CU).
- Delete unused branches/computes — each running compute counts.
- Keep scale-to-zero enabled (default on Free).

Cold start after scale-to-zero is a few hundred ms on the first uncached
request; cached pages do not wake the DB at all.
