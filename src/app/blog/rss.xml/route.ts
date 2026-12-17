import { SITE_URL } from "@/lib/site";
import { listPublishedPosts } from "@/lib/blog/queries";

export const revalidate = 3600;

export async function GET() {
  const base = SITE_URL;
  const { posts } = await listPublishedPosts({ limit: 50 }).catch(() => ({ posts: [] }));
  if (posts.length === 0) {
    return new Response("Not found", { status: 404 });
  }
  const items = posts
    .map(
      (p) => `
    <item>
      <title><![CDATA[${p.title}]]></title>
      <link>${base}/blog/${p.slug}</link>
      <guid>${base}/blog/${p.slug}</guid>
      <description><![CDATA[${p.excerpt || ""}]]></description>
      ${p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ""}
    </item>`,
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>ZainCodes Blog</title>
    <link>${base}/blog</link>
    <description>Articles on Android, Flutter and web development.</description>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}
