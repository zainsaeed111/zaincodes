import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache";
import { SERVICE_ORDER } from "@/lib/services-content";

/** Invalidate all public surfaces after admin CMS writes (no redeploy needed). */
export function revalidateSiteSurfaces(opts?: { projectSlug?: string | null; serviceSlug?: string | null }) {
  try {
    for (const tag of [CACHE_TAGS.site, CACHE_TAGS.projects, CACHE_TAGS.services, CACHE_TAGS.monetization]) {
      revalidateTag(tag, { expire: 0 });
    }
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/services");
    revalidatePath("/blog");
    revalidatePath("/api/projects");
    revalidatePath("/api/content/home");
    revalidatePath("/sitemap.xml");
    if (opts?.projectSlug) {
      revalidatePath(`/portfolio/${opts.projectSlug}`);
      revalidatePath(`/api/projects/${opts.projectSlug}`);
    }
    if (opts?.serviceSlug) {
      revalidatePath(`/services/${opts.serviceSlug}`);
    } else {
      for (const slug of SERVICE_ORDER) {
        revalidatePath(`/services/${slug}`);
      }
    }
  } catch {
    // Ignore outside request context (scripts/tests).
  }
}
