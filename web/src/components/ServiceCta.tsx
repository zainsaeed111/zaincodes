"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { OFFER_WHATSAPP, SERVICE_CTAS, type ServiceKey } from "@/lib/service-cta-data";

type Location = "hero" | "mid" | "bottom" | "sticky";

function pagePath() {
  return typeof window !== "undefined" ? window.location.pathname : "";
}

export function ServiceCta({
  service,
  location,
  compact = false,
}: {
  service: ServiceKey;
  location: Location;
  compact?: boolean;
}) {
  const c = SERVICE_CTAS[service];
  return (
    <section
      className={`service-cta${compact ? " service-cta-compact" : ""}`}
      aria-label="Start a project"
      data-cta-block={location === "bottom" ? "bottom" : undefined}
    >
      {location === "bottom" ? <h2>Start with a small, fixed-price step</h2> : null}
      {!compact ? <p className="service-cta-proof">{c.proof}</p> : null}
      <p className="service-cta-price">{c.priceAnchor}</p>
      <div className="service-cta-actions">
        <a
          className="btn service-cta-whatsapp"
          href={c.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("whatsapp_click", { service, cta_location: location, page_path: pagePath() })
          }
        >
          Chat on WhatsApp
        </a>
        <a
          className="btn btn-secondary"
          href={`mailto:iamzainofficial4211@gmail.com?subject=${encodeURIComponent(c.emailSubject)}`}
          onClick={() =>
            trackEvent("email_click", { service, cta_location: location, page_path: pagePath() })
          }
        >
          Email me
        </a>
      </div>
      {location === "bottom" ? (
        <div className="service-cta-actions">
          <a
            className="btn btn-secondary"
            href={OFFER_WHATSAPP.audit_99}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackEvent("whatsapp_click", { service: "audit", cta_location: location, page_path: pagePath() });
              trackEvent("cta_click", {
                cta_label: "$99 audit",
                offer: "audit_99",
                cta_location: location,
                page_path: pagePath(),
              });
            }}
          >
            $99 App/Website Audit
          </a>
          <a
            className="btn btn-secondary"
            href={OFFER_WHATSAPP.booking_149}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackEvent("whatsapp_click", { service: "booking", cta_location: location, page_path: pagePath() });
              trackEvent("cta_click", {
                cta_label: "$149 booking page",
                offer: "booking_149",
                cta_location: location,
                page_path: pagePath(),
              });
            }}
          >
            $149 Booking/Landing Page
          </a>
        </div>
      ) : null}
    </section>
  );
}

export function StickyMobileCta({ service }: { service: ServiceKey }) {
  const c = SERVICE_CTAS[service];
  const [hidden, setHidden] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targets = document.querySelectorAll('[data-cta-block="bottom"], #contact');
    if (!targets.length || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setHidden(visible.size > 0);
      },
      { threshold: 0.15 },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={barRef} className={`sticky-mobile-cta${hidden ? " is-hidden" : ""}`} aria-hidden={hidden}>
      <a
        className="btn service-cta-whatsapp"
        href={c.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={hidden ? -1 : undefined}
        onClick={() =>
          trackEvent("whatsapp_click", { service, cta_location: "sticky", page_path: pagePath() })
        }
      >
        Chat on WhatsApp
      </a>
      <a
        className="btn btn-secondary"
        href={`mailto:iamzainofficial4211@gmail.com?subject=${encodeURIComponent(c.emailSubject)}`}
        tabIndex={hidden ? -1 : undefined}
        onClick={() =>
          trackEvent("email_click", { service, cta_location: "sticky", page_path: pagePath() })
        }
      >
        Email me
      </a>
    </div>
  );
}
