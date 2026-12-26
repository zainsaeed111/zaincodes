import Link from "next/link";
import { OG_COVER, SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  getPostTagNames,
  getPublishedPostBySlug,
  listRelatedPosts,
} from "@/lib/blog/queries";
import { extractHeadings, htmlToPlainText, injectHeadingIds } from "@/lib/blog/sanitize";
import { getMonetizationConfig, splitArticleForMidSlot } from "@/lib/blog/monetization";
import { BlogAdSlot } from "@/components/blog/BlogAdSlot";
import { ShareButtons } from "@/components/blog/ShareButtons";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post, redirectedFrom } = await getPublishedPostBySlug(slug);
  if (redirectedFrom && post) {
    return { alternates: { canonical: `/blog/${post.slug}` } };
  }
  if (!post) return { title: "Article" };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt || undefined;
  const canonical = post.canonicalUrl || `/blog/${post.slug}`;
  return {
    // SEO titles often already end with the brand; don't append it again
    // via the layout template ("… | Zain Saeed | ZainCodes").
    title: /zaincodes|zain saeed/i.test(title) ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      images: [post.ogImageUrl || post.featuredImageUrl || OG_COVER.url],
    },
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { post, redirectedFrom } = await getPublishedPostBySlug(slug);
  if (redirectedFrom && post) redirect(`/blog/${post.slug}`);
  if (!post) notFound();

  const html = injectHeadingIds(post.bodyHtml || post.body || "");
  const headings = extractHeadings(html);
  const [related, tags, monetization] = await Promise.all([
    listRelatedPosts(post.id, post.categoryId, 3),
    getPostTagNames(post.id),
    getMonetizationConfig(),
  ]);
  const site = SITE_URL;
  const wordCount = htmlToPlainText(html).split(/\s+/).filter(Boolean).length;
  const [htmlBeforeAd, htmlAfterAd] = splitArticleForMidSlot(html);
  const slotTop = process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP?.trim() || null;
  const slotMid = process.env.NEXT_PUBLIC_ADSENSE_SLOT_MID?.trim() || null;
  const slotBottom = process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM?.trim() || null;
  const publishedMs = post.publishedAt ? new Date(post.publishedAt).getTime() : 0;
  const updatedMs = post.updatedAt ? new Date(post.updatedAt).getTime() : 0;
  const showUpdated = updatedMs > 0 && publishedMs > 0 && updatedMs - publishedMs > 86_400_000;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    url: `${site}/blog/${post.slug}`,
    inLanguage: "en",
    headline: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    wordCount,
    articleSection: post.categoryName || undefined,
    keywords: tags.length ? tags.map((t) => t.name).join(", ") : undefined,
    image: post.ogImageUrl || post.featuredImageUrl || undefined,
    author: { "@type": "Person", "@id": `${site}/#person`, name: post.authorName || "Zain Saeed" },
    publisher: { "@id": `${site}/#person` },
    mainEntityOfPage: `${site}/blog/${post.slug}`,
  };

  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog` },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `${site}/blog/${post.slug}`,
      },
    ],
  };

  return (
    <main className="section blog-article-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      <article className="container blog-article">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/blog">Blog</Link>
          {post.categorySlug ? (
            <>
              <span>/</span>
              <Link href={`/blog/category/${post.categorySlug}`}>{post.categoryName}</Link>
            </>
          ) : null}
        </nav>

        <header className="blog-article-head">
          <p className="blog-meta">
            {post.categoryName || "Article"} · {post.readingMinutes || 1} min read
          </p>
          <h1>{post.title}</h1>
          <p className="blog-author">
            By <Link href="/about">{post.authorName || "Zain Saeed"}</Link>
            {post.publishedAt
              ? ` · Published ${new Date(post.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`
              : ""}
            {showUpdated
              ? ` · Updated ${new Date(post.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`
              : ""}
          </p>
          {post.excerpt ? <p className="blog-deck">{post.excerpt}</p> : null}
        </header>

        {monetization.enabled && monetization.affiliateDisclosure ? (
          <p className="blog-disclosure">
            <strong>Disclosure:</strong> {monetization.affiliateDisclosure}{" "}
            <Link href="/disclaimer">Read full disclosure</Link>.
          </p>
        ) : null}

        <BlogAdSlot
          enabled={monetization.enabled}
          clientId={monetization.adsenseClientId}
          slotId={slotTop}
          minHeight={100}
        />

        {post.featuredImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="blog-article-cover"
            src={post.featuredImageUrl}
            alt={post.featuredImageAlt || post.title}
          />
        ) : null}

        <div className="blog-article-layout">
          {headings.length > 2 ? (
            <aside className="blog-toc">
              <p>On this page</p>
              <ul>
                {headings.map((h) => (
                  <li key={h.id} data-level={h.level}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ul>
            </aside>
          ) : (
            <div />
          )}

          <div className="blog-article-body">
            <div className="blog-prose" dangerouslySetInnerHTML={{ __html: htmlBeforeAd }} />
            {htmlAfterAd ? (
              <>
                <BlogAdSlot
                  enabled={monetization.enabled}
                  clientId={monetization.adsenseClientId}
                  slotId={slotMid}
                  minHeight={250}
                />
                <div className="blog-prose" dangerouslySetInnerHTML={{ __html: htmlAfterAd }} />
              </>
            ) : null}
          </div>
        </div>

        <BlogAdSlot
          enabled={monetization.enabled}
          clientId={monetization.adsenseClientId}
          slotId={slotBottom}
          minHeight={120}
        />

        <div className="blog-share">
          <ShareButtons url={`${site}/blog/${post.slug}`} title={post.title} />
        </div>

        {tags.length ? (
          <div className="blog-tags">
            {tags.map((t) => (
              <span key={t.slug}>{t.name}</span>
            ))}
          </div>
        ) : null}

        <aside className="blog-author-card" aria-label="About the author">
          <p className="mono-label">Written by</p>
          <h2>{post.authorName || "Zain Saeed"}</h2>
          <p>
            {post.authorBio ||
              "Software Engineer & Mobile Application Developer specializing in Android (Kotlin), Flutter, React Native, and Next.js production systems."}
          </p>
          <div className="blog-author-links">
            <Link href="/about">About Zain</Link>
            <Link href="/projects">View Projects</Link>
          </div>
        </aside>

        <aside className="blog-cta">
          <h2>Need a product built?</h2>
          <p>ZainCodes ships web, full-stack, and mobile systems with clear architecture.</p>
          <Link className="btn" href="/contact">
            Start a project
          </Link>
        </aside>

        {related.length ? (
          <section className="blog-related">
            <h2>Related articles</h2>
            <div className="blog-card-grid">
              {related.map((r) => (
                <Link key={r.id} href={`/blog/${r.slug}`} className="blog-card">
                  <div className="blog-card-copy">
                    <span className="blog-meta">{r.readingMinutes || 1} min read</span>
                    <h3>{r.title}</h3>
                    <p>{r.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </main>
  );
}
