import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache";

/** Invalidate public blog surfaces after CMS mutations (no redeploy required). */
export function revalidateBlogSurfaces(slug?: string | null, categorySlug?: string | null) {
  try {
    revalidateTag(CACHE_TAGS.blog, { expire: 0 });
    revalidatePath("/"); // homepage Latest articles
    revalidatePath("/blog");
    revalidatePath("/blog/rss.xml");
    revalidatePath("/sitemap.xml");
    revalidatePath("/api/blog");
    revalidatePath("/blog/category/[slug]", "page");
    if (slug) {
      revalidatePath(`/blog/${slug}`);
      revalidatePath(`/api/blog/${slug}`);
    }
    if (categorySlug) revalidatePath(`/blog/category/${categorySlug}`);
  } catch {
    // revalidatePath can throw outside a request context (scripts/tests) — ignore.
  }
}
