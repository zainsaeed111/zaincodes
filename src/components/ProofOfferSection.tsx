import Link from "next/link";
import { ArrowUpRight, BedDouble, Check, GraduationCap, Wallet, Wrench } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { EXPERIENCE_LABEL, OFFER_FAQS, PROOF_ITEMS, STARTER_OFFERS } from "@/lib/offer-content";

const PROOF_ICONS = [GraduationCap, Wrench, BedDouble, Wallet] as const;
const PROOF_TAGS = ["Google Play · Android", "Live on the web", "Live SaaS · Web + mobile", "Google Play · Android"] as const;

export function ProofOfferSection({ showFaq = false }: { showFaq?: boolean }) {
  return (
    <section className="section proof-offer" aria-labelledby="proof-offer-title">
      <div className="container">
        <Reveal>
          <div className="home-section-head proof-offer-head">
            <p className="mono-label">Proof, not promises</p>
            <h2 id="proof-offer-title">Production work you can check</h2>
            <p className="proof-offer-lede">
              {EXPERIENCE_LABEL} of production experience across Android, Flutter and full-stack web. Every card below
              opens the live product, so you can verify the work yourself.
            </p>
          </div>
        </Reveal>

        <ul className="proof-grid" aria-label="Verified production proof">
          {PROOF_ITEMS.map((item, index) => (
            <li key={item.title}>
              <Reveal className="proof-card-reveal" delay={Math.min(index * 0.07, 0.21)} y={14}>
                <article className="proof-card">
                  <div className="proof-card-top">
                    <span className="proof-card-icon" aria-hidden>
                      {(() => { const Icon = PROOF_ICONS[index]; return <Icon size={20} strokeWidth={1.7} />; })()}
                    </span>
                    <span className="proof-card-tag">{PROOF_TAGS[index]}</span>
                  </div>
                  <p className="proof-card-metric">{item.metric}</p>
                  <h3>{item.title}</h3>
                  <p className="proof-card-what">{item.what}</p>
                  <p className="proof-card-note">{item.note}</p>
                  <a
                    className="proof-card-link"
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.linkLabel}: ${item.title}`}
                  >
                    {item.linkLabel}
                    <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
                  </a>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal>
          <div className="home-section-head proof-offer-head proof-offer-head--offer">
            <p className="mono-label">Start small</p>
            <h2>Fixed-price first step</h2>
            <p>
              Not sure yet? Start with a small fixed-price engagement. If it goes well, we scale to a trial sprint and
              then a full project.
            </p>
          </div>
        </Reveal>

        <div className="offer-grid">
          {STARTER_OFFERS.map((offer, index) => (
            <Reveal key={offer.title} className="offer-card-reveal" delay={index * 0.07} y={14}>
              <article className="offer-card">
                <div className="offer-card-top">
                  <p className="offer-card-price">{offer.price}</p>
                  <span className="offer-card-tag">One-time · Fixed</span>
                </div>
                <h3>{offer.title}</h3>
                <p className="offer-card-summary">{offer.summary}</p>
                <ul className="offer-card-points">
                  {offer.points.map((point) => (
                    <li key={point}>
                      <Check size={16} strokeWidth={2} aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <Link className="btn btn-sm offer-card-cta" href="/contact">
                  Start with this <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="proof-offer-foot">
          Prefer to talk first? <Link href="/services">See all services</Link> or{" "}
          <Link href="/contact">discuss your project</Link>.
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
