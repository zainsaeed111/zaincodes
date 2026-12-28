import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JourneySection } from "@/components/JourneySection";
import { SkillsShowcase } from "@/components/SkillsShowcase";
import { StructuredData } from "@/components/StructuredData";
import { getHomeContent, listPublishedProjects } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About Zain Saeed | Software Engineer (Mobile & Full-Stack)",
  description:
    "Zain Saeed is a Software Engineer specializing in mobile apps (Flutter for cross-platform, Android Kotlin for native), full-stack web admin backends, and micro-SaaS products.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [content, projects] = await Promise.all([
    getHomeContent().catch(() => null),
    listPublishedProjects().catch(() => []),
  ]);
  const linkedinUrl =
    content?.social.find(
      (profile) => profile.name.trim().toLowerCase() === "linkedin" && /^https?:\/\//i.test(profile.url),
    )?.url || "https://www.linkedin.com/in/zainsaeeddeveloper";

  const profilePageLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/about`,
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Zain Saeed",
      url: SITE_URL,
      image: `${SITE_URL}/profile-hero.jpg`,
      jobTitle: "Software Engineer",
      description:
        "Remote Software Engineer with 5+ years of production experience in mobile apps (Flutter and Android Kotlin), full-stack web backends, and micro-SaaS products.",
      sameAs: [linkedinUrl, "https://github.com/zainsaeed111"],
    },
  };

  return (
    <main className="portfolio-home">
      <StructuredData data={profilePageLd} />
      <section className="section">
        <div className="container story-layout">
          <div className="page-intro">
            <p className="eyebrow">About</p>
            <h1>Zain Saeed — Software Engineer (Mobile &amp; Full-Stack)</h1>
            <p>
              I am Zain Saeed, a Software Engineer specializing in mobile application development (Flutter for
              cross-platform &amp; Android Kotlin for native) alongside full-stack product engineering. Since September
              2022, I have worked at Kodex Technologies shipping production apps across education, hospitality, fintech,
              healthcare, and e-commerce.
            </p>
            <p>
              Beyond mobile clients, I build complete micro-SaaS products, web admin backends, REST APIs, payment
              workflows, and AI-powered product features. Every release is backed by manual architecture review and
              automated CI testing. Available remotely worldwide.
            </p>
            <div className="page-actions">
              <Link className="btn" href="/contact">
                Discuss Your Project <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden />
              </Link>
              <a className="btn btn-secondary" href={linkedinUrl} rel="noopener noreferrer" target="_blank">
                LinkedIn
              </a>
            </div>
          </div>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-photo"
              src={
                !content?.hero?.avatarUrl ||
                content.hero.avatarUrl === "/Profile.webp" ||
                content.hero.avatarUrl === "/profile-studio.jpg"
                  ? "/profile-hero.jpg"
                  : content.hero.avatarUrl
              }
              alt="Zain Saeed — Software Engineer and Mobile Application Developer in Lahore, Pakistan"
              width={1200}
              height={1500}
              loading="lazy"
            />
            <dl className="story-facts">
              <div>
                <dt className="mono-label">Availability</dt>
                <dd>{content?.about?.location || "Available Remotely (Worldwide)"}</dd>
              </div>
              <div>
                <dt className="mono-label">Currently</dt>
                <dd>Full-Stack &amp; Mobile App Developer (Flutter · Android Kotlin) · Kodex Technologies</dd>
              </div>
              <div>
                <dt className="mono-label">Tenure</dt>
                <dd>September 2022 – Present</dd>
              </div>
              <div>
                <dt className="mono-label">Education</dt>
                <dd>BS Computer Science, Superior University, 2019–2023</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      <JourneySection experience={content?.experience || []} education={content?.education || []} projects={projects} />
      <SkillsShowcase categories={content?.skills || []} />
    </main>
  );
}
