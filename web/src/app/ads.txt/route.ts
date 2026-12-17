import { formatAdsTxtLine, getMonetizationConfig } from "@/lib/blog/monetization";

export const revalidate = 3600;

export async function GET() {
  const config = await getMonetizationConfig();
  const line = formatAdsTxtLine(config.adsenseClientId);

  if (!line) {
    return new Response("# ads.txt not configured yet. Set adsenseClientId in /admin.\n", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return new Response(line, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
