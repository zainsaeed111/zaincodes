import { apiError, apiOk, handleRouteError } from "@/lib/http";
import { getProjectBySlug, getSeo } from "@/lib/content";

export const revalidate = 3600;

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const project = await getProjectBySlug(slug);
    if (!project) return apiError("NOT_FOUND", "Project not found.");
    const seo = await getSeo("project", slug);
    const res = apiOk({ project, seo });
    res.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
