"use client";

import Link from "next/link";
import { ArrowUpRight, Globe, Smartphone } from "lucide-react";
import { CategoryGlyph } from "@/components/brand/CategoryGlyph";
import { TechIcon } from "@/components/brand/TechIcon";
import { SocialGlyph } from "@/components/brand/SocialGlyph";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectOrganizations, type ProjectOrganization } from "@/components/ProjectOrganizations";
import { Reveal } from "@/components/motion/Reveal";
import { resolveCategory } from "@/lib/project-taxonomy";
import { resolveHomeProjectShowcase } from "@/lib/project-media";
import { isTruthyFlag, normalizeShowcaseMode, resolveShowcaseSlides } from "@/lib/showcase";
import { isProjectLink, projectStoreLabel } from "@/lib/url";
import { projectAppStoreLine, projectEditorial, type selectFeaturedWork } from "@/lib/project-editorial";
import { trackEvent } from "@/lib/analytics";

export type WorkItem = {
  slug: string;
  title: string;
  category: string;
  workContext?: string | null;
  organizations?: ProjectOrganization[] | null;
  categoryIcon?: string | null;
  needsGroupReview?: number | null;
  typeSlugs?: string[] | null;
  description?: string | null;
  longDescription?: string | null;
  coverUrl?: string | null;
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
  videoPosterUrl?: string | null;
  showcaseMode?: string | null;
  showcaseAutoplay?: number | null;
  slideshowIntervalMs?: number | null;
  imageFit?: string | null;
  bannerAspect?: string | null;
  scrollPreview?: number | null;
  showcaseImageOrder?: string[] | null;
  isFeatured?: number | null;
  technologies?: string[] | null;
  previewStyle?: string | null;
  screenshots?: Array<{ url: string; alt?: string | null; isCover?: boolean }> | null;
  liveLink?: string | null;
  playStoreLink?: string | null;
  githubLink?: string | null;
};

export function ProjectCard({
  p,
  featured = false,
  numeral,
  showSliderControls = false,
}: {
  p: WorkItem;
  featured?: boolean;
  numeral?: number;
  showSliderControls?: boolean;
}) {
  const tech = (p.technologies || []).slice(0, featured ? 6 : 5);
  const cat = resolveCategory(p.category, p.categoryIcon);
  const editorial = projectEditorial(p.slug);
  const href = `/portfolio/${p.slug}`;
  const mode = normalizeShowcaseMode(p.showcaseMode);
  const canSlide =
    (mode === "slideshow" || (mode === "custom" && isTruthyFlag(p.showcaseAutoplay))) &&
    resolveShowcaseSlides(p).length > 1;
  return (
    <article className={`pg-card ${featured ? "is-featured" : ""}`}>
      {canSlide ? (
        <div className="pg-media">
          <ProjectCover {...p} caseStudyHref={href} showControls={showSliderControls} numeral={numeral} size="md" />
        </div>
      ) : (
        <Link href={href} className="pg-media">
          <ProjectCover {...p} numeral={numeral} size="md" />
        </Link>
      )}
      <div className="pg-body">
        <div className="pg-meta-row">
          <p className="pg-cat">
            <CategoryGlyph icon={cat.icon} size={12} />
            <span>{cat.label}</span>
          </p>
          <ProjectOrganizations organizations={p.organizations} fallbackName={editorial?.organization} />
        </div>
        <h2>
          <Link href={`/portfolio/${p.slug}`}>{p.title}</Link>
        </h2>
        {tech.length ? (
          <ul className="pg-tech">
            {tech.map((t) => (
              <li key={t}>
                <TechIcon name={t} size={16} />
                {t}
              </li>
            ))}
          </ul>
        ) : null}
        {p.description ? <p className="pg-desc">{p.description}</p> : null}
        {editorial ? (
          <p className="pg-result">
            <strong>{editorial.role}</strong>
            <span>{editorial.outcome}</span>
          </p>
        ) : null}
        <div className="pg-actions">
          <Link className="pg-cta" href={`/portfolio/${p.slug}`}>
            View case study <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
          </Link>
          <ProjectLinks project={p} />
        </div>
      </div>
    </article>
  );
}

function ProjectLinks({ project, includeSource = true }: { project: WorkItem; includeSource?: boolean }) {
  const editorial = projectEditorial(project.slug);
  const store = isProjectLink(project.playStoreLink) ? project.playStoreLink : editorial?.store;
  const appStore = projectAppStoreLine(project.longDescription)?.[1];
  const links = [
    isProjectLink(project.liveLink)
      ? {
          url: project.liveLink,
          label: editorial?.liveLabel || `Visit ${project.title}`,
          linkType: "live" as const,
          icon: <Globe size={16} strokeWidth={1.8} aria-hidden />,
        }
      : null,
    store
      ? {
          url: store,
          label: projectStoreLabel(store),
          linkType: (projectStoreLabel(store) === "App Store" ? "app_store" : "play_store") as
            | "app_store"
            | "play_store",
          icon: <Smartphone size={16} strokeWidth={1.8} aria-hidden />,
        }
      : null,
    appStore && appStore !== store
      ? {
          url: appStore,
          label: "App Store",
          linkType: "app_store" as const,
          icon: <Smartphone size={16} strokeWidth={1.8} aria-hidden />,
        }
      : null,
    includeSource && isProjectLink(project.githubLink, "githubLink")
      ? {
          url: project.githubLink,
          label: "GitHub repository",
          linkType: "github" as const,
          icon: <SocialGlyph name="github" size={16} />,
        }
      : null,
  ];
  if (!links.some(Boolean)) return null;
  return (
    <div className="pg-ext">
      {links.map(
        (link) =>
          link && (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("project_link_click", {
                  project_slug: project.slug,
                  link_type: link.linkType,
                })
              }
            >
              {link.icon}
              {link.label}
            </a>
          ),
      )}
    </div>
  );
}

export function WorkShowcase({
  groups,
  showSliderControls = false,
}: {
  groups: ReturnType<typeof selectFeaturedWork<WorkItem>>;
  showSliderControls?: boolean;
}) {
  if (!groups.length) return null;

  return (
    <section className="home-section home-work" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="home-section-head work-index-heading">
          <div>
            <p className="mono-label">Portfolio</p>
            <h2 id="work-title">Selected work</h2>
          </div>
          <Link className="text-link" href="/projects">
            All projects <span aria-hidden>↗</span>
          </Link>
        </div>
        {groups.map((group) => (
          <section className="work-group" key={group.id} aria-labelledby={`work-group-${group.id}`}>
            <div className="work-group-heading">
              <h3 id={`work-group-${group.id}`}>{group.label}</h3>
              {group.detail ? <p>{group.detail}</p> : null}
            </div>
            <ol className="work-index">
              {group.projects.map((project, index) => {
                const href = `/portfolio/${project.slug}`;
                const editorial = projectEditorial(project.slug);
                const { media, canSlide } = resolveHomeProjectShowcase(project);
                return (
                  <li key={project.slug}>
                    <Reveal className="work-index-row" delay={Math.min(index * 0.05, 0.15)}>
                      <span className="work-index-number" aria-hidden>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="work-index-copy">
                        <div className="work-meta-bar">
                          <p className="mono-label">{resolveCategory(project.category, project.categoryIcon).label}</p>
                          <ProjectOrganizations
                            organizations={project.organizations}
                            fallbackName={editorial?.organization}
                          />
                        </div>
                        <h4>
                          <Link href={`/portfolio/${project.slug}`}>
                            {project.title} <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden />
                          </Link>
                        </h4>
                        {project.description ? <p className="work-summary">{project.description}</p> : null}
                        <ProjectLinks project={project} includeSource={false} />
                      </div>
                      {canSlide ? (
                        <div className="work-index-preview">
                          <ProjectCover {...media} caseStudyHref={href} showControls={showSliderControls} size="md" />
                        </div>
                      ) : (
                        <Link
                          href={href}
                          className="work-index-preview"
                          aria-label={`View ${project.title} case study`}
                        >
                          <ProjectCover {...media} size="md" />
                        </Link>
                      )}
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </section>
  );
}
