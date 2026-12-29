import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listPublishedPosts } from "@/lib/blog/queries";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { category, total } = await listPublishedPosts({ categorySlug: slug, limit: 1 });
  if (!category) return { title: "Category", robots: { index: false, follow: false } };
  const descriptions: Record<string, string> = {
    "ai-tools-automation": "AI tools and automation guides from a working developer: Claude Code, Google AI Studio, AI app builders, real prices, limits and production lessons.",
    "mobile-development": "Android and Flutter development guides: Google Play rules, Kotlin, Firebase, exact-error fixes and production lessons from shipped mobile apps.",
    "web-full-stack-development": "Next.js, NestJS and full-stack development guides: deployment fixes, backends, databases and production lessons from real projects.",
    "technology-trends-analysis": "Technology trends and analysis for developers: what is actually changing, what it costs, and what to learn or ignore in 2027.",
    "developer-tutorials": "Developer tutorials and checklists: step-by-step fixes for Android, Flutter, Next.js and Google Play problems developers actually hit.",
  };
  return {
    title: `${category.name} — ZainCodes Blog`,
    description: descriptions[slug] || `Articles in ${category.name} from ZainCodes: practical guides and production lessons from a working developer.`,
    alternates: { canonical: `/blog/category/${slug}` },
    // Empty categories stay reachable (no 404) but out of search indexes
    // until they have published articles.
    robots: total > 0 ? undefined : { index: false, follow: true },
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { posts, category, total } = await listPublishedPosts({ categorySlug: slug, limit: 24 });
  if (!category) notFound();
  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} — ZainCodes Blog`,
    url: `${SITE_URL}/blog/category/${slug}`,
    publisher: { "@id": `${SITE_URL}/#person` },
  };

  return (
    <main className="section blog-index">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }} />
      <div className="container">
        <nav className="blog-breadcrumbs">
          <Link href="/blog">Blog</Link>
          <span>/</span>
          <span>{category.name}</span>
        </nav>
        <div className="blog-index-head">
          <div>
            <p className="eyebrow">Category</p>
            <h1>{category.name}</h1>
            <p className="blog-lede">{total} article{total === 1 ? "" : "s"}</p>
          </div>
        </div>
        {!posts.length ? (
          <div className="blog-empty-state">
            <h2>Coming soon</h2>
            <p>
              No published articles in {category.name} yet. New writing is on the way —
              browse the latest articles in the meantime.
            </p>
            <Link className="btn" href="/blog">
              Browse all articles
            </Link>
          </div>
        ) : (
          <div className="blog-card-grid">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="blog-card">
                <div className="blog-card-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.featuredImageUrl || "/brand/zaincodes-icon-dark.svg"}
                    alt={post.featuredImageAlt || post.title}
                    loading="lazy"
                  />
                </div>
                <div className="blog-card-copy">
                  <span className="blog-meta">{post.readingMinutes || 1} min read</span>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
