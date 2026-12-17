import type { Metadata } from "next";
import { AboutSection } from "@/components/AboutSection";
import { ContactSection } from "@/components/ContactSection";
import { HeroStage } from "@/components/HeroStage";
import { JourneySection } from "@/components/JourneySection";
import { ServicesShowcase } from "@/components/ServicesShowcase";
import { SkillsShowcase } from "@/components/SkillsShowcase";
import { WorkShowcase } from "@/components/WorkShowcase";
import { getHomeContent, listPublishedProjects, listPublishedServices } from "@/lib/content";
import { listPublishedPosts } from "@/lib/blog/queries";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "ZainCodes — Web, Full Stack & Mobile Development" },
  description:
    "Hire ZainCodes for custom web development, full-stack systems, and Android/Flutter mobile apps. Clear process, real case studies, production focus.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  let content: Awaited<ReturnType<typeof getHomeContent>> = {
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
  } as unknown as Awaited<ReturnType<typeof getHomeContent>>;
  let projects: Awaited<ReturnType<typeof listPublishedProjects>> = [];
  let latestPosts: Awaited<ReturnType<typeof listPublishedPosts>>["posts"] = [];
  let services: Awaited<ReturnType<typeof listPublishedServices>> = [];
  try {
    content = await getHomeContent();
    projects = await listPublishedProjects();
    services = await listPublishedServices();
    latestPosts = (await listPublishedPosts({ limit: 3 })).posts;
  } catch {
    // Keep homepage renderable if local DB is warming or locked.
  }
  const hero = content.hero;
  const about = content.about;

  return (
    <main>
      <HeroStage
        badge={hero?.badge}
        badgeEnabled={hero?.badgeEnabled == null ? true : Number(hero.badgeEnabled) !== 0}
        greeting={hero?.greeting}
        description={hero?.description}
        avatarUrl={hero?.avatarUrl}
      />

      <AboutSection
        introTitle={about?.introTitle}
        introText={about?.introText}
        location={about?.location || content.contact?.location}
        experienceSummary={about?.experienceSummary}
        educationSummary={about?.educationSummary}
        company={about?.company}
        years={hero?.statYears}
        productsShipped={hero?.statApps}
        hasResume={Boolean(content.resume)}
      />

      <ServicesShowcase
        services={services.map((s) => ({
          slug: s.slug,
          title: s.title,
          summary: s.summary,
          capabilities: s.capabilities || [],
          href: s.href || null,
          sortOrder: s.sortOrder,
        }))}
      />

      <WorkShowcase projects={projects} />

      <SkillsShowcase categories={content.skills || []} />

      <JourneySection experience={content.experience || []} education={content.education || []} />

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
        email={content.contact?.email}
        phone={content.contact?.phone}
        location={content.contact?.location}
        whatsapp={content.settings?.whatsappE164 || content.contact?.phone}
        social={(content.social || []).map((s) => ({ name: s.name, url: s.url, icon: s.icon }))}
      />
    </main>
  );
}
