import { apiOk, handleRouteError } from "@/lib/http";
import { listPublishedProjects } from "@/lib/content";

export const revalidate = 3600;

export async function GET() {
  try {
    const projects = await listPublishedProjects();
    const res = apiOk({ projects, count: projects.length });
    res.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
