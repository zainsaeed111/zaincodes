import { apiOk, handleRouteError } from "@/lib/http";
import { listPublishedProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const projects = await listPublishedProjects();
    const res = apiOk({ projects, count: projects.length });
    res.headers.set("Cache-Control", "no-store, max-age=0");
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
