"use client";

import { FormEvent, useState } from "react";
import { AlertCircle, ArrowUpRight, Check, LoaderCircle, Mail, MapPin, Phone } from "lucide-react";
import { SocialGlyph } from "@/components/brand/SocialGlyph";
import { TimeZoneHelper } from "@/components/TimeZoneHelper";
import { trackEvent } from "@/lib/analytics";

type Social = { name: string; url: string; icon?: string | null };

export function ContactSection({
  email,
  phone,
  location,
  whatsapp,
  social,
  standalone = false,
}: {
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  whatsapp?: string | null;
  social: Social[];
  standalone?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [fallback, setFallback] = useState<{ whatsapp: string; email: string } | null>(null);
  const Heading = standalone ? "h1" : "h2";
  const FormHeading = standalone ? "h2" : "h3";
  const resolvedEmail = email || "iamzainofficial4211@gmail.com";
  const waDigits = (whatsapp || phone || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent("Hi Zain — I’d like to discuss a project.")}`
    : null;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    setFallback(null);
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const projectType = String(form.get("platform") || "android");
    const budgetValue = String(form.get("budget") || "").trim();
    const message = String(form.get("message") || "").trim();

    // Stable lead_id per session so retries reuse it (one form_submit per lead).
    let leadId = "";
    try {
      leadId = sessionStorage.getItem("zc_lead_id") || "";
      if (!leadId) {
        const d = new Date();
        const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
        leadId = `ZC-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        sessionStorage.setItem("zc_lead_id", leadId);
      }
    } catch {
      leadId = "";
    }
    const params = new URLSearchParams(window.location.search);
    const utm = (key: string) => {
      const fromUrl = params.get(key) || "";
      try {
        if (fromUrl) sessionStorage.setItem(`zc_${key}`, fromUrl);
        return fromUrl || sessionStorage.getItem(`zc_${key}`) || "";
      } catch {
        return fromUrl;
      }
    };

    const fallbackText = encodeURIComponent(
      `Hi Zain, I tried the contact form. I'm ${name} (${email}). Project: ${projectType}. ${message}`,
    );
    const showFallback = (text: string) => {
      setMsg({ type: "err", text });
      setFallback({
        whatsapp: `https://wa.me/923049057852?text=${fallbackText}`,
        email: `mailto:${resolvedEmail}?subject=${encodeURIComponent(`Project enquiry — ${projectType}`)}&body=${fallbackText}`,
      });
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          platform: projectType,
          existingStack: form.get("existingStack"),
          budget: budgetValue || undefined,
          message,
          website: form.get("website"),
          leadId: leadId || undefined,
          sourcePage: window.location.pathname,
          utmSource: utm("utm_source") || undefined,
          utmMedium: utm("utm_medium") || undefined,
          utmCampaign: utm("utm_campaign") || undefined,
          utmContent: utm("utm_content") || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429) {
          setMsg({
            type: "err",
            text: "Too many messages from this connection. Please WhatsApp me instead: +92 304 9057852.",
          });
        } else if (res.status === 422) {
          setMsg({ type: "err", text: "Please check the form — a valid email and a few details help me reply." });
        } else {
          showFallback(
            "⚠️ Something went wrong on my side — your message is still here. Please send it on WhatsApp or email so it isn't lost:",
          );
        }
        return;
      }
      trackEvent("form_submit", {
        project_type: projectType,
        source_page: window.location.pathname,
        lead_id: data.lead_id || leadId,
        db_saved: data.db_saved ? "yes" : "no",
      });
      trackEvent("contact_inquiry_submitted", {
        project_type: projectType,
        has_budget: Boolean(budgetValue),
      });
      setMsg({
        type: "ok",
        text: `✅ Message received — thank you, ${name}. I reply within 24 hours. Need me faster? WhatsApp: +92 304 9057852.${data.lead_id ? ` Ref: ${data.lead_id}` : ""}`,
      });
      try {
        sessionStorage.removeItem("zc_lead_id");
      } catch {}
      formElement.reset();
    } catch {
      showFallback(
        "⚠️ Something went wrong on my side — your message is still here. Please send it on WhatsApp or email so it isn't lost:",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="home-section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="container contact-shell">
        <div className="contact-intro">
          <p className="mono-label">Contact</p>
          <Heading id="contact-title">Let’s build or improve your application.</Heading>
          <p className="contact-lede">
            Need a Kotlin developer, Flutter engineer or support for an existing mobile and web product? Share your
            project requirements, current technology stack and timeline. We can discuss a focused development milestone
            that fits your needs.
          </p>

          <div className="contact-direct">
            <a
              className="contact-direct-link"
              href={`mailto:${resolvedEmail}`}
              onClick={() =>
                trackEvent("email_click", {
                  service: "general",
                  cta_location: "contact",
                  page_path: window.location.pathname,
                })
              }
            >
              <span>
                <Mail size={16} strokeWidth={1.8} aria-hidden /> Email
              </span>
              <strong>{resolvedEmail}</strong>
            </a>
            {waHref ? (
              <a
                className="contact-direct-link"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    service: "general",
                    cta_location: "contact",
                    page_path: window.location.pathname,
                  })
                }
              >
                <span>
                  <Phone size={16} strokeWidth={1.8} aria-hidden /> WhatsApp
                </span>
                <strong>{whatsapp || phone}</strong>
              </a>
            ) : null}
            {location ? (
              <div className="contact-direct-link static">
                <span>
                  <MapPin size={16} strokeWidth={1.8} aria-hidden /> Availability
                </span>
                <strong>{location}</strong>
              </div>
            ) : null}
          </div>

          {social.length ? (
            <div className="contact-social">
              {social
                .filter((s) => /^https?:\/\//i.test(s.url))
                .map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-btn"
                    aria-label={s.name}
                  >
                    <SocialGlyph name={s.name} size={16} />
                    <span>{s.name}</span>
                  </a>
                ))}
            </div>
          ) : null}
          <TimeZoneHelper />
        </div>

        <form className="contact-form tw:grid tw:self-start tw:gap-4" aria-labelledby="inquiry-title" onSubmit={onSubmit}>
          <div className="contact-form-header">
            <FormHeading id="inquiry-title">Project inquiry</FormHeading>
          </div>
          <div className="contact-form-row tw:grid tw:gap-4">
            <label>
              Name
              <input name="name" required minLength={2} maxLength={80} placeholder="Your name" autoComplete="name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required maxLength={120} placeholder="you@company.com" autoComplete="email" />
            </label>
          </div>
          <div className="contact-form-row tw:grid tw:gap-4">
            <label>
              Project type
              <select name="platform" defaultValue="android">
                <option value="android">Native Android App (Kotlin / Java)</option>
                <option value="flutter">Flutter App</option>
                <option value="react_native">React Native / Expo App</option>
                <option value="web_saas">Web &amp; SaaS (React / Next.js)</option>
                <option value="maintenance_media">App Maintenance &amp; Media</option>
                <option value="audit_99">Audit ($99)</option>
                <option value="booking_149">Booking page ($149)</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>
              Optional budget
              <select name="budget" defaultValue="">
                <option value="">Prefer not to share / Flexible</option>
                <option value="Under $2,000">Under $2,000</option>
                <option value="$2,000 - $5,000">$2,000 – $5,000</option>
                <option value="$5,000 - $10,000">$5,000 – $10,000</option>
                <option value="$10,000+">$10,000+</option>
                <option value="Hourly / Contract">Hourly / Monthly contract</option>
              </select>
            </label>
          </div>
          <label>
            Existing technology stack
            <input
              name="existingStack"
              maxLength={120}
              placeholder="e.g. Kotlin, Retrofit, REST APIs, Flutter, Next.js — or new product"
            />
          </label>
          <label>
            Project requirements
            <textarea
              name="message"
              required
              minLength={20}
              maxLength={3000}
              rows={5}
              placeholder="What are you building/fixing? Link to your app/site if live."
            />
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
          <button className="btn contact-submit" type="submit" disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle size={18} strokeWidth={1.8} aria-hidden /> Sending…
              </>
            ) : (
              <>
                Discuss Your Project <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden />
              </>
            )}
          </button>
          <p className="muted" style={{ fontSize: "0.82rem", lineHeight: 1.5, margin: 0 }}>
            Privacy: Your contact details and requirements are used only to respond to your inquiry, are never sent to
            analytics, and are not shared with third parties. Prefer direct email? Write to{" "}
            <a
              href={`mailto:${resolvedEmail}`}
              onClick={() =>
                trackEvent("email_click", {
                  service: "general",
                  cta_location: "contact",
                  page_path: window.location.pathname,
                })
              }
            >
              {resolvedEmail}
            </a>
            .
          </p>
          {msg ? (
            <div role={msg.type === "err" ? "alert" : "status"} className={`notice ${msg.type === "err" ? "error" : ""}`}>
              {msg.type === "err" ? (
                <AlertCircle size={18} strokeWidth={1.8} aria-hidden />
              ) : (
                <Check size={18} strokeWidth={1.8} aria-hidden />
              )}
              {msg.text}
            </div>
          ) : null}
          {fallback ? (
            <div className="service-cta-actions">
              <a
                className="btn service-cta-whatsapp"
                href={fallback.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    service: "general",
                    cta_location: "contact",
                    page_path: window.location.pathname,
                  })
                }
              >
                Send on WhatsApp
              </a>
              <a
                className="btn btn-secondary"
                href={fallback.email}
                onClick={() =>
                  trackEvent("email_click", {
                    service: "general",
                    cta_location: "contact",
                    page_path: window.location.pathname,
                  })
                }
              >
                Send by email
              </a>
            </div>
          ) : null}
        </form>
      </div>
    </section>
  );
}
