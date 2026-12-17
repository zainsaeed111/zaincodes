"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Download, Menu, X } from "lucide-react";
import { SocialGlyph } from "@/components/brand/SocialGlyph";

const baseLinks = [
  { href: "/projects", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog", requiresPosts: true },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  hasResume,
  hasBlogPosts = false,
  social = [],
}: {
  hasResume: boolean;
  hasBlogPosts?: boolean;
  social?: Array<{ name: string; url: string }>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) nav.current?.querySelector("a")?.focus();
  }, [open]);

  if (pathname?.startsWith("/admin")) return null;

  const links = baseLinks.filter((item) => !item.requiresPosts || hasBlogPosts);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="container nav-row">
        <BrandLogo size="sm" />
        <nav ref={nav} id="site-navigation" aria-label="Main navigation" className={`nav-links ${open ? "open" : ""}`}>
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                {label}
              </Link>
            );
          })}
          {hasResume ? (
            <a className="nav-resume btn btn-secondary" href="/api/resume" onClick={() => setOpen(false)}>
              <Download size={16} strokeWidth={1.8} aria-hidden />
              Resume
            </a>
          ) : null}
          <div className="nav-social">
            {social
              .filter(({ url }) => /^https?:\/\//i.test(url))
              .map(({ name, url }) => (
                <a href={url} key={url} aria-label={name} target="_blank" rel="noopener noreferrer">
                  <SocialGlyph name={name} />
                </a>
              ))}
          </div>
        </nav>
        <div className="nav-controls">
          <ThemeToggle />
          <button
            ref={toggle}
            className="nav-toggle"
            type="button"
            aria-controls="site-navigation"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((visible) => !visible)}
          >
            {open ? <X size={20} strokeWidth={1.8} aria-hidden /> : <Menu size={20} strokeWidth={1.8} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}
