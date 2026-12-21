import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

const primaryBio =
  "I am Zain Saeed, a Software Engineer specializing in mobile application development (Flutter for cross-platform & Android Kotlin for native) alongside full-stack product engineering. With 5+ years of production experience at Kodex Technologies and for international clients, I ship production apps across education, hospitality, fintech, healthcare, and e-commerce.";

const secondaryBio =
  "Beyond mobile clients, I build complete micro-SaaS products, web admin backends, REST APIs, payment workflows, and AI-powered product features. Every release is backed by manual architecture review and automated CI testing. Available remotely worldwide.";

export function AboutSection({
  introText,
  company,
  location,
  hasResume,
}: {
  introText?: string | null;
  company?: string | null;
  location?: string | null;
  hasResume: boolean;
}) {
  const normalized = introText?.trim() || "";
  const isLegacy = normalized.startsWith("Mobile Application Developer with 3+ years of experience");
  const paragraphs = !normalized || isLegacy ? [primaryBio, secondaryBio] : normalized.split(/\n{2,}/);

  return (
    <section className="home-section" id="about" aria-labelledby="about-title">
      <div className="container about-pull">
        <div className="home-section-head">
          <p className="mono-label">About</p>
          <h2 id="about-title">Mobile &amp; full-stack product engineering</h2>
        </div>
        <Reveal className="home-section-copy" y={14}>
          <p className="about-pullquote">{paragraphs[0]}</p>
          {paragraphs.slice(1).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <dl className="about-facts">
            <div>
              <dt className="mono-label">Experience</dt>
              <dd>5+ years of production experience</dd>
            </div>
            <div>
              <dt className="mono-label">Availability</dt>
              <dd>{location || "Available Remotely (Worldwide)"}</dd>
            </div>
            <div>
              <dt className="mono-label">Role</dt>
              <dd>Full-Stack &amp; Mobile App Developer (Flutter · Android Kotlin) · {company?.split(",")[0] || "Kodex Technologies"}</dd>
            </div>
            <div>
              <dt className="mono-label">Education</dt>
              <dd>BS Computer Science, Superior University, 2019–2023</dd>
            </div>
          </dl>
          <div className="home-actions tw:flex tw:flex-wrap tw:items-center tw:gap-x-4 tw:gap-y-2">
            {hasResume ? (
              <a className="text-link" href="/api/resume">
                Download resume <span aria-hidden>↗</span>
              </a>
            ) : null}
            <Link className="text-link" href="/about">
              More about me <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
            </Link>
            <Link className="text-link" href="/contact">
              Discuss your project <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
