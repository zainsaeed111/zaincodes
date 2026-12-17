import { unstable_cache } from "next/cache";

/**
 * Public-content cache tags. Admin mutations invalidate these with
 * expire: 0 (see cms-revalidate / blog/revalidate) so publishing stays
 * instant-live, while normal visitors/bots are served from cache and
 * never wake the Neon database.
 */
export const CACHE_TAGS = {
  site: "site-content",
  projects: "projects",
  services: "services",
  blog: "blog",
  monetization: "monetization",
} as const;

/** Safety-net TTL: even without a mutation, data refreshes hourly. */
export const PUBLIC_CACHE_REVALIDATE_SECONDS = 3600;

export function cachedPublic<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
  key: string,
  tags: string[],
): (...args: Args) => Promise<Result> {
  return unstable_cache(fn, [key], {
    tags,
    revalidate: PUBLIC_CACHE_REVALIDATE_SECONDS,
  });
}
