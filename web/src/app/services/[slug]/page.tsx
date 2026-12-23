import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { ServiceIcon } from "@/components/brand/ServiceIcon";
import { ProjectCover } from "@/components/ProjectCover";
import { StructuredData } from "@/components/StructuredData";
import { ServiceCta, StickyMobileCta } from "@/components/ServiceCta";
import { SERVICE_KEY_BY_SLUG } from "@/lib/service-cta-data";
import { listPublishedProjects } from "@/lib/content";
import { getService } from "@/lib/services-content";
import { breadcrumb, OG_COVER, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Services" };
  return {
    title: { absolute: service.metaTitle },
    description: service.metaDescription,
    keywords: service.keywords,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { type: "website", title: service.metaTitle, description: service.metaDescription, url: `/services/${slug}`, images: [OG_COVER] },
    twitter: { card: "summary_large_image", title: service.metaTitle, description: service.metaDescription, images: [OG_COVER.url] },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const projects = await listPublishedProjects().catch(() => []);
  const related = service.relatedSlugs
    .map((relSlug) => projects.find((project) => project.slug === relSlug))
    .filter((project): project is NonNullable<typeof project> => Boolean(project));

  return (
    <main className="service-detail">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              name: service.title,
              description: service.summary,
              url: `${SITE_URL}/services/${slug}`,
              provider: { "@id": `${SITE_URL}/#person` },
            },
            {
              "@type": "FAQPage",
              mainEntity: service.faqs.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ],
        }}
      />
      <StructuredData data={breadcrumb({ name: "Services", path: "/services" }, { name: service.title, path: `/services/${slug}` })} />
      <div className="service-detail-hero section">
        <div className="container">
          <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/services">Services</Link>
            <span>/</span>
            <span aria-current="page">{service.title}</span>
          </nav>
          <Link className="case-back" href="/services">
            <ArrowLeft size={16} strokeWidth={1.8} aria-hidden /> All services
          </Link>
          <div className="page-intro">
            <span className="feature-icon">
              <ServiceIcon slug={slug} size={28} />
            </span>
            <p className="eyebrow">Services</p>
            <h1>{service.title}</h1>
            <p>{service.summary}</p>
            <ServiceCta service={SERVICE_KEY_BY_SLUG[slug] ?? "hub"} location="hero" />
          </div>
        </div>
      </div>

      <div className="container section service-detail-body">
        <div className="service-approach">
          <p className="eyebrow">Scope</p>
          <h2>What is covered</h2>
          <ul className="case-list">
            {service.scope.map((item) => (
              <li key={item}>
                <Check size={16} strokeWidth={1.8} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <p className="eyebrow" style={{ marginTop: "2rem" }}>
            Delivery
          </p>
          <h2>How I work on {service.title.toLowerCase()}</h2>
          {service.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <h3 style={{ marginTop: "1.5rem" }}>Typical workflow</h3>
          <ol className="case-list">
            {service.process.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <ServiceCta service={SERVICE_KEY_BY_SLUG[slug] ?? "hub"} location="mid" compact />

        <section className="service-faq">
          <p className="eyebrow">Questions</p>
          <h2>Frequently asked questions</h2>
          {service.faqs.map(({ q, a }) => (
            <details key={q}>
              <summary>
                {q}
                <ChevronDown size={20} strokeWidth={1.8} aria-hidden />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>

        {related.length ? (
          <section className="service-proof">
            <p className="eyebrow">Relevant work</p>
            <h2>Related case studies</h2>
            <div className="pg-grid">
              {related.map((project) => (
                <article className="pg-card" key={project.slug}>
                  <Link className="pg-media" href={`/portfolio/${project.slug}`}>
                    <ProjectCover {...project} interactive={false} />
                  </Link>
                  <div className="pg-body">
                    <h3>
                      <Link href={`/portfolio/${project.slug}`}>{project.title}</Link>
                    </h3>
                    {project.description ? <p className="pg-desc">{project.description}</p> : null}
                    <Link className="pg-cta" href={`/portfolio/${project.slug}`}>
                      View case study <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {service.relatedPosts.length ? (
          <section className="service-proof">
            <p className="eyebrow">From the blog</p>
            <h2>Related guides</h2>
            <ul className="case-list">
              {service.relatedPosts.map((post) => (
                <li key={post.href}><Link href={post.href}>{post.title}</Link></li>
              ))}
            </ul>
          </section>
        ) : null}

        <ServiceCta service={SERVICE_KEY_BY_SLUG[slug] ?? "hub"} location="bottom" />
      </div>
      <StickyMobileCta service={SERVICE_KEY_BY_SLUG[slug] ?? "hub"} />
    </main>
  );
}
