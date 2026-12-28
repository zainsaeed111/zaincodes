import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db/client";
import { blogCategories, blogPosts, projects } from "@/db/schema";
import { SERVICE_PAGES } from "@/lib/services-content";
import { repoPublishedPosts } from "@/lib/blog/queries";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const coreRoutes = ["", "/projects", "/services", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer"].map(
    (path) => ({
      url: `${base}${path || "/"}`,
      lastModified: new Date(),
    }),
  );

  const serviceRoutes = SERVICE_PAGES.map((s) => ({
    url: `${base}/services/${s.slug}`,
    lastModified: new Date(),
  }));

  let projectRoutes: MetadataRoute.Sitemap = [];
  let blogIndexRoutes: MetadataRoute.Sitemap = [];
  let blogRoutes: MetadataRoute.Sitemap = [];
  let categoryRoutes: MetadataRoute.Sitemap = [];
  const mergedPosts = new Map<string, Date>();
  try {
    await ensureSchema();
    const db = getDb();
    const publishedProjects = await db
      .select({ slug: projects.slug, updatedAt: projects.updatedAt })
      .from(projects)
      .where(eq(projects.status, "published"));
    projectRoutes = publishedProjects.map((p) => ({
      url: `${base}/portfolio/${p.slug}`,
      lastModified: p.updatedAt,
    }));
    const posts = await db
      .select({ slug: blogPosts.slug, publishedAt: blogPosts.publishedAt, updatedAt: blogPosts.updatedAt })
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"));
    for (const p of posts) mergedPosts.set(p.slug, p.updatedAt || p.publishedAt || new Date());
    if (posts.length > 0) {
      const cats = await db.select({ id: blogCategories.id, slug: blogCategories.slug }).from(blogCategories);
      const usedCategoryIds = new Set(
        (await db.select({ categoryId: blogPosts.categoryId }).from(blogPosts).where(eq(blogPosts.status, "published")))
          .map((r) => r.categoryId)
          .filter((id): id is number => id != null),
      );
      categoryRoutes = cats
        .filter((c) => usedCategoryIds.has(c.id))
        .map((c) => ({ url: `${base}/blog/category/${c.slug}`, lastModified: new Date() }));
    }
  } catch {
    // DB may be down (Neon allowance) — repo posts below still fill the sitemap.
  }
  // Merge repo posts (code-published, Neon-down fallback) so every live
  // article is listed. The RSS feed is not a page and stays out.
  for (const p of repoPublishedPosts()) {
    if (!mergedPosts.has(p.slug)) {
      const parsed = p.publishedAt ? new Date(p.publishedAt) : null;
      mergedPosts.set(p.slug, parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date());
    }
  }
  if (mergedPosts.size > 0) {
    blogIndexRoutes = [{ url: `${base}/blog`, lastModified: new Date() }];
    blogRoutes = [...mergedPosts.entries()].map(([slug, lastModified]) => ({
      url: `${base}/blog/${slug}`,
      lastModified,
    }));
  }

  // DB-down fallback (Neon paused): portfolio case studies and used blog
  // categories must stay in the sitemap, otherwise Google sees them vanish
  // (discovered pages dropped 37 -> 24 in Search Console, 28 Dec 2026).
  if (projectRoutes.length === 0) {
    const fallbackProjects = [
      "campus-insight-ii-skans",
      "foxtserve",
      "foxtinn-hotel-operations",
      "baby-sos-childcare",
      "beep",
      "rabbet-paylink-fintech",
      "parrotpal-ai-calorie-tracker",
      "forsa-multivendor-ecommerce",
      "jkl-therapy-medical",
      "flutter-web-ecommerce",
    ];
    projectRoutes = fallbackProjects.map((slug) => ({
      url: `${base}/portfolio/${slug}`,
      lastModified: new Date(),
    }));
  }
  if (categoryRoutes.length === 0) {
    const used = new Set(repoPublishedPosts().map((post) => post.categorySlug).filter(Boolean));
    categoryRoutes = [...used].map((slug) => ({
      url: `${base}/blog/category/${slug}`,
      lastModified: new Date(),
    }));
  }

  const all = [...coreRoutes, ...serviceRoutes, ...projectRoutes, ...blogIndexRoutes, ...blogRoutes, ...categoryRoutes];
  return [...new Map(all.map((route) => [route.url, route])).values()];
}
