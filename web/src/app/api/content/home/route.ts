import { apiOk, handleRouteError } from "@/lib/http";
import { getHomeContent, getSeo } from "@/lib/content";

export const revalidate = 3600;

export async function GET() {
  try {
    const content = await getHomeContent();
    const seo = await getSeo("page", "home");
    const res = apiOk({ ...content, seo });
    res.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
