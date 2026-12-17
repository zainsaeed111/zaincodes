import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db/client";
import { blogCategories, blogPosts, projects } from "@/db/schema";
import { SERVICE_PAGES } from "@/lib/services-content";
import { promoteDueScheduledPosts } from "@/lib/blog/queries";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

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
  try {
    await ensureSchema();
    await promoteDueScheduledPosts();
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
    if (posts.length > 0) {
      blogIndexRoutes = ["/blog", "/blog/rss.xml"].map((path) => ({
        url: `${base}${path}`,
        lastModified: new Date(),
      }));
      blogRoutes = posts.map((p) => ({
        url: `${base}/blog/${p.slug}`,
        lastModified: p.updatedAt || p.publishedAt || new Date(),
      }));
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
    // ignore during build without DB
  }

  return [...coreRoutes, ...serviceRoutes, ...projectRoutes, ...blogIndexRoutes, ...blogRoutes, ...categoryRoutes];
}
