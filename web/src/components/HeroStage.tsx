import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { LahoreClock } from "@/components/TimeZoneHelper";

const DEFAULT_BADGE = "Available for Remote Contracts & Full-Time Roles";
const DEFAULT_HEADLINE = "Software Engineer";
const DEFAULT_GREETING = "Hi, I'm Zain Saeed";
const DEFAULT_SPECIALIZATION =
  "Mobile Apps (Flutter for Cross-Platform · Android Kotlin for Native) · Full-Stack & Micro-SaaS";
const DEFAULT_SUBHEADLINE =
  "I specialize in mobile application development—building cross-platform products with Flutter and native Android apps with Kotlin—backed by full-stack product engineering. With 5+ years of production experience, I ship micro-SaaS platforms, web admin backends, AI-enabled features, and scalable mobile & web apps remotely for international teams.";

export function HeroStage({
  avatarUrl,
  linkedinUrl,
  badge,
  badgeEnabled,
  greeting,
  headline,
  subheadline,
  statYears,
  projectCount,
}: {
  avatarUrl?: string | null;
  linkedinUrl?: string;
  badge?: string | null;
  badgeEnabled: boolean;
  greeting?: string | null;
  headline?: string | null;
  subheadline?: string | null;
  statApps?: number | null;
  statYears?: number | null;
  statSatisfaction?: number | null;
  projectCount: number;
}) {
  const rawPortrait = avatarUrl?.trim();
  const portrait =
    !rawPortrait || rawPortrait === "/Profile.webp" || rawPortrait === "/profile-studio.jpg"
      ? "/profile-hero.jpg"
      : rawPortrait;
  const customPortrait = portrait !== "/profile-hero.jpg";
  const badgeText = badge?.trim() || DEFAULT_BADGE;
  const heroGreeting = greeting?.trim() || DEFAULT_GREETING;
  const heroTitle = headline?.trim() || DEFAULT_HEADLINE;
  const heroLead = (subheadline?.trim() || DEFAULT_SUBHEADLINE).replace(/\b[1-4]\+ years/g, "5+ years");
  const yearsLabel = statYears && statYears >= 5 ? `${statYears}+` : "5+";
  const projectsLabel = projectCount > 0 ? String(projectCount) : "10";

  return (
    <section className="home-hero container" aria-labelledby="hero-title">
      <div className="home-hero-copy">
        {badgeEnabled ? (
          <p className="hero-availability mono-label">
            <i aria-hidden />
            {badgeText}
          </p>
        ) : null}
        <p className="hero-name">{heroGreeting}</p>
        <h1 id="hero-title">{heroTitle}</h1>
        <p className="hero-stack">{DEFAULT_SPECIALIZATION}</p>
        <p className="home-hero-lead">{heroLead}</p>
        <div className="home-actions page-actions">
          <Link className="btn" href="/contact">
            Discuss Your Project <ArrowUpRight size={20} strokeWidth={1.8} aria-hidden />
          </Link>
          <Link className="btn btn-secondary" href="#work">
            View My Work <ArrowDown size={20} strokeWidth={1.8} aria-hidden />
          </Link>
        </div>
      </div>

      <figure className="hero-margin hero-portrait-orbit">
        <div className="hero-editorial-portrait">
          <Image
            className="hero-photo"
            src={portrait}
            unoptimized={customPortrait}
            alt="Zain Saeed — Software Engineer specializing in Mobile Apps (Flutter and Android Kotlin) and Full-Stack Systems"
            fill
            preload
            sizes="(max-width: 639px) 84vw, (max-width: 1023px) 36vw, 400px"
          />
        </div>

        <figcaption className="hero-portrait-caption">
          <div>
            <strong>Zain Saeed</strong>
            <span>Mobile Apps (Flutter &amp; Kotlin) · Full-Stack</span>
          </div>
          <p className="mono-label">
            <LahoreClock />
          </p>
          {linkedinUrl ? (
            <a
              className="hero-profile-link"
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
            </a>
          ) : null}
        </figcaption>
      </figure>

      <ul className="proof-strip tw:tabular-nums" aria-label="Career highlights">
        <li>
          <strong>{yearsLabel}</strong>
          <span>years of professional experience</span>
        </li>
        <li>
          <strong>{projectsLabel}</strong>
          <span>portfolio projects</span>
        </li>
        <li>
          <strong>10K+</strong>
          <span>downloads on Campus Insight</span>
        </li>
      </ul>
    </section>
  );
}
