"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SERVICE_ORDER, getService } from "@/lib/services-content";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { ServiceIcon } from "@/components/brand/ServiceIcon";
import { SocialGlyph } from "@/components/brand/SocialGlyph";
import { trackEvent } from "@/lib/analytics";

type Props = {
  blurb?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  social?: Array<{ name: string; url: string }>;
  hasResume?: boolean;
  hasBlogPosts?: boolean;
};

export function SiteFooter({ blurb, email, whatsapp, social = [], hasResume, hasBlogPosts = false }: Props) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const digits = (whatsapp || "").replace(/[^\d]/g, "");
  const profiles = social.filter((item) => item.name.trim() && /^https?:\/\//i.test(item.url));

  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand-block">
          <BrandLogo size="sm" />
          <p>
            {blurb ||
              "Software Engineer building mobile apps (Flutter & Android Kotlin), web admin backends, and micro-SaaS products. Available remotely worldwide."}
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <h2 className="mono-label">Explore</h2>
          <div className="footer-links">
            <Link href="/projects">Projects</Link>
            <Link href="/services">Services</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            {hasResume ? <a href="/api/resume">Resume</a> : null}
          </div>
        </nav>
        <nav aria-label="Services">
          <h2 className="mono-label">Services</h2>
          <div className="footer-links">
            {SERVICE_ORDER.map((slug) => (
              <Link key={slug} href={`/services/${slug}`}>
                <ServiceIcon slug={slug} size={16} />
                {getService(slug)?.title}
              </Link>
            ))}
          </div>
        </nav>
        <div>
          <h2 className="mono-label">Connect</h2>
          <div className="footer-links">
            {email ? (
              <a
                href={`mailto:${email}`}
                onClick={() => trackEvent("email_click", { service: "general", cta_location: "footer", page_path: pathname || "" })}
              >
                <Mail size={16} strokeWidth={1.8} aria-hidden />
                Email
              </a>
            ) : null}
            {digits ? (
              <a
                href={`https://wa.me/${digits}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", { service: "general", cta_location: "footer", page_path: pathname || "" })
                }
              >
                <Phone size={16} strokeWidth={1.8} aria-hidden />
                WhatsApp <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
              </a>
            ) : null}
            {profiles.map((profile) => (
              <a
                key={profile.url}
                className="footer-social-btn"
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialGlyph name={profile.name} size={16} />
                {profile.name}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="container footer-bottom mono-label">
        <span>© {new Date().getFullYear()} Zain Saeed</span>
        <span className="footer-legal-links">
          <Link href="/privacy-policy">Privacy Policy</Link>
          <span aria-hidden="true">·</span>
          <Link href="/terms">Terms</Link>
          <span aria-hidden="true">·</span>
          <Link href="/disclaimer">Disclaimer</Link>
        </span>
      </div>
    </footer>
  );
}
