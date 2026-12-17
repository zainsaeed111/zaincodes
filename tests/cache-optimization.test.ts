import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CACHE_TAGS, PUBLIC_CACHE_REVALIDATE_SECONDS } from "@/lib/cache";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");

describe("Neon cache optimization", () => {
  it("defines stable public cache tags with hourly safety-net TTL", () => {
    expect(Object.values(CACHE_TAGS)).toEqual(
      expect.arrayContaining(["site-content", "projects", "services", "blog", "monetization"]),
    );
    expect(PUBLIC_CACHE_REVALIDATE_SECONDS).toBe(3600);
  });

  it("health and keep-alive never touch the database", () => {
    for (const f of ["src/app/api/health/route.ts", "src/app/api/cron/keep-alive/route.ts"]) {
      const src = read(f);
      expect(src).not.toContain("checkDbHealth");
      expect(src).not.toContain("getDb(");
      expect(src).not.toContain("ensureSchema");
    }
    expect(read("vercel.json")).not.toContain("keep-alive");
  });

  it("public pages are ISR, only admin/preview stay force-dynamic", () => {
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? walk(p) : [p];
      });
    const dynamic = walk(path.join(root, "src/app"))
      .filter((f) => /\.(ts|tsx)$/.test(f))
      .filter((f) => read(path.relative(root, f)).includes('dynamic = "force-dynamic"'))
      .map((f) => path.relative(root, f));
    expect(dynamic.sort()).toEqual([
      "src/app/admin/layout.tsx",
      "src/app/blog/preview/[id]/page.tsx",
    ]);
  });

  it("admin mutations invalidate cache tags immediately", () => {
    expect(read("src/lib/cms-revalidate.ts")).toContain("revalidateTag(tag, { expire: 0 })");
    expect(read("src/lib/blog/revalidate.ts")).toContain("revalidateTag(CACHE_TAGS.blog, { expire: 0 })");
  });

  it("public blog reads do not write (no scheduled-promote on GET)", () => {
    const queries = read("src/lib/blog/queries.ts");
    const publicReads = queries.slice(queries.indexOf("listPublishedPostsUncached"));
    expect(publicReads).not.toContain("promoteDueScheduledPosts()");
  });
});
