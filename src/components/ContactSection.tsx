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
  const Heading = standalone ? "h1" : "h2";
  const FormHeading = standalone ? "h2" : "h3";
  const resolvedEmail = email || "iamzainofficial4211@gmail.com";
  const waDigits = (whatsapp || phone || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent("Hi Zain — I’d like to discuss a project.")}`
    : null;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const projectType = String(form.get("platform") || "android");
    const budgetValue = String(form.get("budget") || "").trim();

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          platform: projectType,
          existingStack: form.get("existingStack"),
          budget: budgetValue || undefined,
          message: form.get("message"),
          website: form.get("website"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({
          type: "err",
          text: `${data.error?.message || "Could not send your inquiry."} You can also email ${resolvedEmail} directly.`,
        });
        return;
      }
      trackEvent("contact_inquiry_submitted", {
        project_type: projectType,
        has_budget: Boolean(budgetValue),
      });
      setMsg({
        type: "ok",
        text:
          data.delivery === "queued"
            ? "Thanks — your inquiry has been sent. I will reply with a focused next step."
            : `Thanks — your inquiry has been saved for review. For urgent timelines, you can also write to ${resolvedEmail}.`,
      });
      formElement.reset();
    } catch {
      setMsg({
        type: "err",
        text: `Network error while sending. Please email ${resolvedEmail} directly.`,
      });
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
                trackEvent("contact_email_click", {
                  location: standalone ? "contact_page" : "home_contact",
                })
              }
            >
              <span>
                <Mail size={16} strokeWidth={1.8} aria-hidden /> Email
              </span>
              <strong>{resolvedEmail}</strong>
            </a>
            {waHref ? (
              <a className="contact-direct-link" href={waHref} target="_blank" rel="noopener noreferrer">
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
              <input name="name" required minLength={2} placeholder="Your name" autoComplete="name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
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
              maxLength={200}
              placeholder="e.g. Kotlin, Retrofit, REST APIs, Flutter, Next.js — or new product"
            />
          </label>
          <label>
            Project requirements
            <textarea
              name="message"
              required
              minLength={10}
              rows={5}
              placeholder="Share your goals, key features, timeline and any constraints…"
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
              onClick={() => trackEvent("contact_email_click", { location: "form_fallback" })}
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
        </form>
      </div>
    </section>
  );
}
