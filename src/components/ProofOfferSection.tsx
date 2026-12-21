import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EXPERIENCE_LABEL, OFFER_FAQS, PROOF_ITEMS, STARTER_OFFERS } from "@/lib/offer-content";

export function ProofOfferSection({ showFaq = false }: { showFaq?: boolean }) {
  return (
    <section className="section" aria-labelledby="proof-offer-title">
      <div className="container">
        <div className="home-section-head">
          <p className="mono-label">Proof, not promises</p>
          <h2 id="proof-offer-title">Production work you can check</h2>
          <p>
            {EXPERIENCE_LABEL} of production experience across Android, Flutter and full-stack web. Every claim below
            links to a live product or case study.
          </p>
        </div>
        <ul className="proof-strip" aria-label="Verified production proof">
          {PROOF_ITEMS.map((item) => (
            <li key={item.label}>
              <strong>{item.metric}</strong>
              <span>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label} <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden />
                  </a>
                ) : (
                  <Link href={item.href}>{item.label}</Link>
                )}
              </span>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>

        <div className="home-section-head">
          <p className="mono-label">Start small</p>
          <h2>Fixed-price first step</h2>
          <p>Not sure yet? Start with a small fixed-price engagement. If it goes well, we scale to a trial sprint and then a full project.</p>
        </div>
        <div className="blog-card-grid">
          {STARTER_OFFERS.map((offer) => (
            <article key={offer.title} className="blog-card">
              <div className="blog-card-copy">
                <span className="blog-meta">Fixed price</span>
                <h3>
                  {offer.price} — {offer.title}
                </h3>
                <p>{offer.summary}</p>
                <ul>
                  {offer.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <Link className="btn btn-sm" href="/contact">
                  Start with this <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p>
          Prefer to talk first? <Link href="/services">See all services</Link> or <Link href="/contact">discuss your project</Link>.
        </p>

        {showFaq ? (
          <section className="service-faq" aria-labelledby="offer-faq-title">
            <p className="eyebrow">FAQ</p>
            <h2 id="offer-faq-title">Pricing, process and remote work</h2>
            {OFFER_FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </section>
        ) : null}
      </div>
    </section>
  );
}
