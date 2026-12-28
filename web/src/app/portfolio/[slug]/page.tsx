import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectExternalLink } from "@/components/ProjectExternalLink";
import { ProjectGallery } from "@/components/ProjectGallery";
import { ProjectOrganizations } from "@/components/ProjectOrganizations";
import { TechIcon } from "@/components/brand/TechIcon";
import { arrangeProjectMedia, projectAppStoreLine, projectEditorial } from "@/lib/project-editorial";
import { getService } from "@/lib/services-content";
import { breadcrumb, OG_COVER, SITE_URL } from "@/lib/site";
import { StructuredData } from "@/components/StructuredData";
import { Reveal } from "@/components/motion/Reveal";
import { getProjectBySlug, listPublishedProjects } from "@/lib/content";
import { parseVideoUrl } from "@/lib/media";
import { defaultProjectMedia } from "@/lib/project-media";
import { categoryMetaLabel, resolveCategory } from "@/lib/project-taxonomy";
import { isProjectLink, projectStoreLabel } from "@/lib/url";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project" };
  const coverUrl = project.coverUrl || defaultProjectMedia(project)?.cover.url;
  const metaTitle =
    slug === "campus-insight-ii-skans"
      ? "Campus Insight LMS App — Android Case Study by Zain Saeed"
      : `${project.title} Case Study`;
  return {
    title: slug === "campus-insight-ii-skans" ? { absolute: metaTitle } : metaTitle,
    description:
      slug === "campus-insight-ii-skans"
        ? "Campus Insight LMS (SKANS, 10K+ downloads): Zain Saeed's Android contribution — secure Media3 video, signed URLs, offline lessons, Zoom classes."
        : project.description || project.longDescription || undefined,
    alternates: { canonical: `/portfolio/${slug}` },
    openGraph: {
      title: project.title,
      description: project.description || undefined,
      url: `/portfolio/${slug}`,
      images: coverUrl ? [coverUrl] : [OG_COVER],
    },
    twitter: { card: "summary_large_image", images: [coverUrl || OG_COVER.url] },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const all = await listPublishedProjects();
  const idx = all.findIndex((p) => p.slug === project.slug);
  const next = all[(idx + 1) % all.length];
  const prev = all[(idx - 1 + all.length) % all.length];
  const related = all.filter((p) => p.slug !== project.slug).slice(0, 3);

  const editorial = projectEditorial(slug);
  const bundledMedia = defaultProjectMedia(project);
  const coverUrl = project.coverUrl || project.thumbnailUrl;
  const cover = coverUrl ? { url: coverUrl } : bundledMedia?.cover ?? null;
  const screenshots = project.screenshots.filter(
    (image, index, arr) => arr.findIndex(({ url }) => url === image.url) === index,
  );
  const images = arrangeProjectMedia(
    slug,
    cover,
    bundledMedia ? [...bundledMedia.alternateCovers, ...bundledMedia.screenshots] : screenshots,
  );

  const tech = (project.technologies as string[] | null) || [];
  const features = (project.features as string[] | null) || [];
  const highlights = (project.highlights as string[] | null) || [];
  const video = parseVideoUrl(project.videoUrl);
  const liveLink = isProjectLink(project.liveLink) ? project.liveLink : null;
  const storeLink = isProjectLink(project.playStoreLink) ? project.playStoreLink : editorial?.store;
  const githubLink = isProjectLink(project.githubLink, "githubLink") ? project.githubLink : null;
  const appStoreLine = projectAppStoreLine(project.longDescription);
  const appStoreLink = isProjectLink(appStoreLine?.[1]) ? appStoreLine[1] : null;
  const overview =
    appStoreLine && appStoreLink ? project.longDescription?.replace(appStoreLine[0], "").trim() : project.longDescription;
  const liveLabel = editorial?.liveLabel || `Visit ${project.title}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: project.title,
    description: project.description,
    url: `${SITE_URL}/portfolio/${project.slug}`,
    author: { "@id": `${SITE_URL}/#person` },
    image: new URL(project.coverUrl || bundledMedia?.cover.url || OG_COVER.url, SITE_URL).href,
    sameAs: [liveLink, storeLink, githubLink, appStoreLink].filter(Boolean),
  };

  return (
    <main className="case-study">
      <StructuredData data={jsonLd} />
      <StructuredData data={breadcrumb({ name: "Projects", path: "/projects" }, { name: project.title, path: `/portfolio/${slug}` })} />

      <div className="case-hero">
        <div className="container case-hero-grid">
          <div className="case-hero-copy">
            <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <Link href="/projects">Projects</Link>
              <span>/</span>
              <span aria-current="page">{project.title}</span>
            </nav>
            <Link href="/projects" className="case-back">
              <ArrowLeft size={16} strokeWidth={1.8} aria-hidden /> All projects
            </Link>
            <p className="eyebrow">{categoryMetaLabel(project.category, project.workContext)}</p>
            <h1>{project.title}</h1>
            {project.description ? <p className="case-summary">{project.description}</p> : null}
            {editorial || project.organizations?.length ? (
              <dl className="case-facts">
                <div>
                  <dt className="mono-label">Organization</dt>
                  <dd>
                    <ProjectOrganizations
                      organizations={project.organizations}
                      fallbackName={editorial?.organization || "Kodex Technologies"}
                      className="case-org-links"
                    />
                  </dd>
                </div>
                {editorial ? (
                  <div>
                    <dt className="mono-label">{editorial.role}</dt>
                    <dd>{editorial.outcome}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
            <div className="case-actions">
              {liveLink ? (
                <ProjectExternalLink href={liveLink} slug={slug} linkType="live" className="btn">
                  {liveLabel}
                </ProjectExternalLink>
              ) : null}
              {storeLink ? (
                <ProjectExternalLink
                  href={storeLink}
                  slug={slug}
                  linkType={projectStoreLabel(storeLink) === "App Store" ? "app_store" : "play_store"}
                  className="btn btn-secondary"
                >
                  {projectStoreLabel(storeLink)}
                </ProjectExternalLink>
              ) : null}
              {appStoreLink && appStoreLink !== storeLink ? (
                <ProjectExternalLink
                  href={appStoreLink}
                  slug={slug}
                  linkType="app_store"
                  className="btn btn-secondary"
                >
                  App Store
                </ProjectExternalLink>
              ) : null}
              {githubLink ? (
                <ProjectExternalLink href={githubLink} slug={slug} linkType="github" className="btn btn-secondary">
                  GitHub repository
                </ProjectExternalLink>
              ) : null}
              {video ? (
                <ProjectExternalLink
                  href={video.watchUrl}
                  slug={slug}
                  linkType="video"
                  className="btn btn-secondary"
                >
                  Watch walkthrough
                </ProjectExternalLink>
              ) : null}
            </div>
          </div>
          <div className="case-hero-media">
            <ProjectCover {...project} showcaseMode={video ? "video" : project.showcaseMode} size="lg" />
          </div>
        </div>
      </div>

      <div className="container case-body">
        {images.length || editorial ? (
          <section className="case-block case-gallery-section" aria-labelledby="gallery-title">
            <p className="eyebrow">Media</p>
            <h2 id="gallery-title">Project gallery</h2>
            <ProjectGallery
              images={images}
              title={project.title}
              slug={slug}
              device={editorial?.device ?? (/mobile|android|flutter/i.test(project.category) ? "phone" : "browser")}
              categoryLabel={resolveCategory(project.category, project.categoryIcon).label}
              technologies={tech}
            />
          </section>
        ) : null}
        <div className="case-grid">
          <div className="case-main">
            {overview ? (
              <Reveal>
                <section className="case-block">
                  <h2>Overview</h2>
                  <p className="case-prose">{overview}</p>
                </section>
              </Reveal>
            ) : null}

            {project.problem ? (
              <Reveal>
                <section className="case-block">
                  <h2>Problem</h2>
                  <p className="case-prose">{project.problem}</p>
                </section>
              </Reveal>
            ) : null}

            {project.solution ? (
              <Reveal>
                <section className="case-block">
                  <h2>My contributions</h2>
                  <p className="case-prose">{project.solution}</p>
                </section>
              </Reveal>
            ) : null}

            {features.length ? (
              <Reveal>
                <section className="case-block">
                  <h2>Delivered workflows</h2>
                  <ul className="case-list">
                    {features.map((f) => (
                      <li key={f}>
                        <Check size={16} strokeWidth={1.8} aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            ) : null}

            {project.architecture ? (
              <Reveal>
                <section className="case-block">
                  <h2>Architecture</h2>
                  <p className="case-prose">{project.architecture}</p>
                </section>
              </Reveal>
            ) : null}

            {video ? (
              <Reveal>
                <section className="case-block">
                  <h2>Video</h2>
                  <div className="case-gallery-wrap">
                    {video.canEmbed && video.embedUrl && video.provider !== "direct" ? (
                      <div className="video-embed-frame">
                        <iframe
                          src={video.embedUrl}
                          title={`${project.title} video`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          loading="lazy"
                        />
                      </div>
                    ) : video.provider === "direct" && video.embedUrl ? (
                      <video
                        src={video.embedUrl}
                        controls
                        playsInline
                        poster={project.videoPosterUrl || project.coverUrl || undefined}
                        style={{ width: "100%", borderRadius: 12 }}
                      />
                    ) : (
                      <ProjectExternalLink href={video.watchUrl} slug={slug} linkType="video" className="btn">
                        Open video
                      </ProjectExternalLink>
                    )}
                  </div>
                </section>
              </Reveal>
            ) : null}
          </div>

          <aside className="case-aside">
            {tech.length ? (
              <Reveal>
                <div className="case-meta-card">
                  <h2>Stack</h2>
                  <div className="case-tags">
                    {tech.map((t) => (
                      <span key={t}>
                        <TechIcon name={t} size={16} />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ) : null}

            {highlights.length ? (
              <Reveal delay={0.05}>
                <div className="case-meta-card">
                  <h2>Highlights</h2>
                  <ul className="case-list compact">
                    {highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}

            {liveLink || storeLink || appStoreLink || githubLink || video ? (
              <Reveal delay={0.08}>
                <div className="case-meta-card">
                  <h2>Approved links</h2>
                  <div className="case-aside-links">
                    {liveLink ? (
                      <ProjectExternalLink href={liveLink} slug={slug} linkType="live">
                        {liveLabel}
                      </ProjectExternalLink>
                    ) : null}
                    {storeLink ? (
                      <ProjectExternalLink
                        href={storeLink}
                        slug={slug}
                        linkType={projectStoreLabel(storeLink) === "App Store" ? "app_store" : "play_store"}
                      >
                        {projectStoreLabel(storeLink)}
                      </ProjectExternalLink>
                    ) : null}
                    {appStoreLink && appStoreLink !== storeLink ? (
                      <ProjectExternalLink href={appStoreLink} slug={slug} linkType="app_store">
                        App Store
                      </ProjectExternalLink>
                    ) : null}
                    {githubLink ? (
                      <ProjectExternalLink href={githubLink} slug={slug} linkType="github">
                        GitHub repository
                      </ProjectExternalLink>
                    ) : null}
                    {video ? (
                      <ProjectExternalLink href={video.watchUrl} slug={slug} linkType="video">
                        Video walkthrough
                      </ProjectExternalLink>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            ) : null}
          </aside>
        </div>

        {related.length ? (
          <section className="case-block">
            <h2>Related projects</h2>
            <div className="pg-grid" style={{ marginTop: "1rem" }}>
              {related.map((p) => (
                <article key={p.slug} className="pg-card">
                  <Link href={`/portfolio/${p.slug}`} className="pg-media">
                    <ProjectCover
                      {...p}
                      numeral={all.findIndex((item) => item.slug === p.slug) + 1}
                      size="sm"
                      interactive={false}
                      showcaseAutoplay={0}
                      scrollPreview={0}
                    />
                  </Link>
                  <div className="pg-body">
                    <p className="pg-cat">{resolveCategory(p.category).label}</p>
                    <h3>
                      <Link href={`/portfolio/${p.slug}`}>{p.title}</Link>
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <div className="case-nav">
          {prev && prev.slug !== project.slug ? (
            <Link href={`/portfolio/${prev.slug}`} className="case-nav-link">
              <span>Previous</span>
              <strong>{prev.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {next && next.slug !== project.slug ? (
            <Link href={`/portfolio/${next.slug}`} className="case-nav-link next">
              <span>Next</span>
              <strong>{next.title}</strong>
            </Link>
          ) : null}
        </div>

        <div className="case-cta-band">
          <div>
            <h2>Have a similar product in mind?</h2>
            <p>Share your requirements, current stack and timeline — I will reply with a focused next step.</p>
            {editorial ? (
              <Link className="text-link" href={`/services/${editorial.service}`}>
                {getService(editorial.service)?.title}
              </Link>
            ) : null}
          </div>
          <Link className="btn" href="/contact">
            Discuss Your Project
          </Link>
        </div>
      </div>
    </main>
  );
}
