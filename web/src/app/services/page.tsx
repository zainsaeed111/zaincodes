import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { listPublishedServices } from "@/lib/content";
import { getService, SERVICE_ORDER } from "@/lib/services-content";
import { ServiceIcon } from "@/components/brand/ServiceIcon";
import { ProofOfferSection } from "@/components/ProofOfferSection";
import { OFFER_FAQS } from "@/lib/offer-content";
import { StructuredData } from "@/components/StructuredData";
import { OG_COVER } from "@/lib/site";
import { ServiceCta, StickyMobileCta } from "@/components/ServiceCta";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Hire a Remote Mobile and Full-Stack Developer | Zain Saeed" },
  description: "Hire Zain Saeed for Android, Flutter, React Native or web development. 5+ years, live products with 10K+ downloads. Start with a $99 audit or $149 booking page.",
  alternates: { canonical: "/services" },
  openGraph: { type: "website", title: "Hire a Remote Mobile and Full-Stack Developer | Zain Saeed", description: "Hire Zain Saeed for Android, Flutter, React Native or web development. 5+ years, live products with 10K+ downloads. Start with a $99 audit or $149 booking page.", url: "/services", images: [OG_COVER] },
  twitter: { card: "summary_large_image", title: "Hire a Remote Mobile and Full-Stack Developer | Zain Saeed", description: "Hire Zain Saeed for Android, Flutter, React Native or web development. 5+ years, live products with 10K+ downloads. Start with a $99 audit or $149 booking page.", images: [OG_COVER.url] },
};

export default async function ServicesPage() {
  const cms = await listPublishedServices().catch(() => []);
  return (
    <main className="section">
      <div className="container">
        <header className="page-intro">
          <p className="eyebrow">Services</p>
          <h1>Development services</h1>
          <p>
            Android-first mobile engineering supported by Flutter, React Native, and modern React and Next.js web
            applications. 5+ years of production experience, available remotely worldwide — start with a $99 audit
            or a $149 booking page, or discuss a full project.
          </p>
          <ServiceCta service="hub" location="hero" />
        </header>
        <ol className="service-catalog">
          {SERVICE_ORDER.map((slug, index) => {
            const service = getService(slug)!;
            const current = cms.find((item) => item.slug === slug);
            return (
              <li key={slug}>
                <Link href={current?.href?.trim() || `/services/${slug}`}>
                  <span className="mono-label service-index-number" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="feature-icon">
                    <ServiceIcon slug={slug} />
                  </span>
                  <div>
                    <h2>{current?.title || service.title}</h2>
                    <p>{current?.summary || service.summary}</p>
                  </div>
                  <ArrowUpRight size={20} strokeWidth={1.8} aria-hidden />
                  <span className="service-catalog-preview">
                    <ServiceIcon slug={slug} size={32} />
                    <strong>{service.title}</strong>
                    <span>{service.body[0]}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
        <ServiceCta service="hub" location="mid" compact />
        <ProofOfferSection showFaq />
        <StructuredData data={{"@context":"https://schema.org","@type":"FAQPage",mainEntity:OFFER_FAQS.map(({q,a})=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))}} />
        <ServiceCta service="hub" location="bottom" />
      </div>
      <StickyMobileCta service="hub" />
    </main>
  );
}
