import { apiOk, handleRouteError } from "@/lib/http";
import { getHomeContent, getSeo } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getHomeContent();
    const seo = await getSeo("page", "home");
    const res = apiOk({ ...content, seo });
    res.headers.set("Cache-Control", "no-store, max-age=0");
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
