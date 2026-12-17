import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceIcon } from "@/components/brand/ServiceIcon";
import { Reveal } from "@/components/motion/Reveal";
import { getService, SERVICE_ORDER } from "@/lib/services-content";

type ServiceItem = {
  slug: string;
  title: string;
  summary?: string | null;
  href?: string | null;
};

export function ServicesShowcase({ services }: { services: ServiceItem[] }) {
  const bySlug = new Map(services.map((service) => [service.slug, service]));
  return (
    <section className="home-section service-section" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="home-section-head">
          <p className="mono-label">Services</p>
          <h2 id="services-title">What I build</h2>
            <Link href="/services" className="text-link">All services <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden /></Link>
        </div>
        <ol className="service-index">
          {SERVICE_ORDER.slice(0, 5).map((slug, index) => {
            const item = bySlug.get(slug);
            const service = getService(slug);
            const title = item?.title || service?.title;
            const href = item?.href?.trim() || `/services/${slug}`;
            return (
              <li key={slug}>
                <Reveal delay={Math.min(index * 0.05, 0.2)} y={12}>
                  <Link href={href}>
                    <span className="service-index-marker"><span className="mono-label service-index-number" aria-hidden>{String(index + 1).padStart(2, "0")}</span><ServiceIcon slug={slug} /></span>
                    <div><h3>{title}</h3><p>{item?.summary || service?.summary}</p></div>
                    <ArrowUpRight size={20} strokeWidth={1.8} aria-hidden className="service-index-arrow" />
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
