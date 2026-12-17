"use client";

import { useEffect, useRef } from "react";

type Props = {
  clientId: string | null;
  slotId?: string | null;
  enabled: boolean;
  label?: string;
  minHeight?: number;
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * CLS-safe Google AdSense slot for blog article surfaces.
 * Stays hidden unless monetization is enabled and both clientId + slotId exist.
 */
export function BlogAdSlot({
  clientId,
  slotId,
  enabled,
  label = "Advertisement",
  minHeight = 120,
}: Props) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!enabled || !clientId || !slotId || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // Ad blockers or unapproved script states should never break article rendering.
    }
  }, [enabled, clientId, slotId]);

  if (!enabled || !clientId || !slotId) return null;

  return (
    <aside className="blog-ad-slot" style={{ minHeight }} aria-label={label}>
      <span className="blog-ad-label mono-label">{label}</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block", textAlign: "center" }}
        data-ad-layout="in-article"
        data-ad-format="fluid"
        data-ad-client={clientId}
        data-ad-slot={slotId}
      />
    </aside>
  );
}
