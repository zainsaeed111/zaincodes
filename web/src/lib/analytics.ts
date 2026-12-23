"use client";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

const recentEvents = new Map<string, number>();
const DEDUPE_MS = 800;

/**
 * Emits non-PII analytics events to GA4 (`gtag` / `dataLayer`) when configured.
 * Never pass personal names, emails, message text, or form values here.
 */
export function trackEvent(
  eventName:
    | "contact_inquiry_submitted"
    | "contact_email_click"
    | "project_link_click"
    | "form_submit"
    | "whatsapp_click"
    | "email_click"
    | "cta_click",
  params: Record<string, string | boolean>,
) {
  if (typeof window === "undefined") return;
  const dedupeKey = `${eventName}:${JSON.stringify(params)}`;
  const now = Date.now();
  const prev = recentEvents.get(dedupeKey) ?? 0;
  if (now - prev < DEDUPE_MS) return;
  recentEvents.set(dedupeKey, now);

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
    return;
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params });
  }
}
