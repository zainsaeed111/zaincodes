import type { Metadata } from "next";
import { AboutSection } from "@/components/AboutSection";
import { ContactSection } from "@/components/ContactSection";
import { HeroStage } from "@/components/HeroStage";
import { HowIWork } from "@/components/HowIWork";
import { ProofOfferSection } from "@/components/ProofOfferSection";
import { JourneySection } from "@/components/JourneySection";
import { ServicesShowcase } from "@/components/ServicesShowcase";
import { SkillsShowcase } from "@/components/SkillsShowcase";
import { WorkShowcase } from "@/components/WorkShowcase";
import { getHomeContent, listPublishedProjects, listPublishedServices } from "@/lib/content";
import { StructuredData } from "@/components/StructuredData";
import { OG_COVER, SITE_URL } from "@/lib/site";
import { selectFeaturedWork } from "@/lib/project-editorial";
import { listPublishedPosts } from "@/lib/blog/queries";
import Link from "next/link";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Hire a Remote Android & Flutter Developer | Zain Saeed" },
  description: "Remote developer with 5+ years building production Android, Flutter and web apps used by real users. Start small: $99 app/website audit, reply within 24 hours.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", title: "Hire a Remote Android & Flutter Developer | Zain Saeed", description: "Remote developer with 5+ years building production Android, Flutter and web apps used by real users. Start small: $99 app/website audit, reply within 24 hours.", url: "/", images: [OG_COVER] },
  twitter: { card: "summary_large_image", title: "Hire a Remote Android & Flutter Developer | Zain Saeed", description: "Remote developer with 5+ years building production Android, Flutter and web apps used by real users. Start small: $99 app/website audit, reply within 24 hours.", images: [OG_COVER.url] },
};

export default async function HomePage() {
  const emptyContent = {
    hero: null,
    about: null,
    contact: null,
    settings: null,
    social: [],
    resume: null,
    skills: [],
    experience: [],
    education: [],
    featuredProjects: [],
  };
  const content = await getHomeContent().catch(() => emptyContent);
  const [projects, services, latest] =
    content === emptyContent
      ? [[], [], { posts: [] }]
      : await Promise.all([
          listPublishedProjects().catch(() => []),
          listPublishedServices().catch(() => []),
          listPublishedPosts({ limit: 3 }).catch(() => ({ posts: [] })),
        ]);
  const latestPosts = latest.posts;
  const hero = content.hero;
  const about = content.about;
  const showSliderControls = Number(content.settings?.showSliderControls ?? 0) === 1;
  const featuredWork = selectFeaturedWork(projects);
  const linkedin =
    content.social.find(
      (profile) => profile.name.trim().toLowerCase() === "linkedin" && /^https?:\/\//i.test(profile.url),
    )?.url || "https://www.linkedin.com/in/zainsaeeddeveloper";

  return (
    <main className="portfolio-home">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: featuredWork
            .flatMap(({ projects }) => projects)
            .map(({ slug, title }, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: title,
              url: `${SITE_URL}/portfolio/${slug}`,
            })),
        }}
      />
      <HeroStage
        badge={hero?.badge}
        badgeEnabled={hero?.badgeEnabled == null ? true : Number(hero.badgeEnabled) !== 0}
        greeting={hero?.greeting}
        headline={hero?.title}
        subheadline={hero?.description}
        avatarUrl={hero?.avatarUrl}
        statApps={hero?.statApps}
        statYears={hero?.statYears}
        statSatisfaction={hero?.statSatisfaction}
        linkedinUrl={linkedin}
        projectCount={projects.length}
      />

      <WorkShowcase groups={featuredWork} showSliderControls={showSliderControls} />
      <ServicesShowcase
        services={services.map((s) => ({
          slug: s.slug,
          title: s.title,
          summary: s.summary,
          href: s.href || null,
        }))}
      />
      <ProofOfferSection />
      <SkillsShowcase categories={content.skills || []} />
      <JourneySection experience={content.experience || []} education={content.education || []} projects={projects} />
      <HowIWork />

      <AboutSection
        introText={about?.introText}
        location={about?.location || content.contact?.location}
        company={about?.company}
        hasResume={Boolean(content.resume)}
      />

      {latestPosts.length ? (
        <section className="section blog-index">
          <div className="container">
            <div className="blog-index-head">
              <div>
                <p className="eyebrow">Blog</p>
                <h2>Latest articles</h2>
              </div>
              <Link className="btn btn-secondary btn-sm" href="/blog">
                All articles
              </Link>
            </div>
            <div className="blog-card-grid">
              {latestPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="blog-card">
                  <div className="blog-card-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.featuredImageUrl || "/brand/zaincodes-icon-dark.svg"}
                      alt={post.featuredImageAlt || post.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="blog-card-copy">
                    <span className="blog-meta">
                      {post.categoryName || "Article"} · {post.readingMinutes || 1} min read
                    </span>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ContactSection
        email={content.contact?.email || "iamzainofficial4211@gmail.com"}
        phone={content.contact?.phone || "+92-304-9057852"}
        location={content.contact?.location || "Available Remotely (Worldwide)"}
        whatsapp={content.settings?.whatsappE164 || content.contact?.phone || "+92-304-9057852"}
        social={
          content.social?.length
            ? content.social.map((s) => ({ name: s.name, url: s.url, icon: s.icon }))
            : [
                { name: "GitHub", url: "https://github.com/zainsaeed111" },
                { name: "LinkedIn", url: "https://www.linkedin.com/in/zainsaeeddeveloper" },
              ]
        }
      />
    </main>
  );
}
