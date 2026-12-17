import type { ComponentProps } from "react";
import { ProjectBanner } from "@/components/ProjectBanner";
import { ProjectPlaceholder } from "@/components/ProjectPlaceholder";
import { ProjectThumbnail } from "@/components/ProjectThumbnail";
import { projectEditorial } from "@/lib/project-editorial";
import { defaultProjectMedia } from "@/lib/project-media";
import { resolveCategory } from "@/lib/project-taxonomy";

type CoverProps = Omit<ComponentProps<typeof ProjectBanner>, "fallback" | "bannerAspect"> & {
  slug: string;
  numeral?: number;
  typeSlugs?: string[] | null;
  technologies?: string[] | null;
  caseStudyHref?: string;
  showControls?: boolean;
};

export function ProjectCover({ slug, numeral, typeSlugs, technologies, caseStudyHref, showControls = false, ...media }: CoverProps) {
  const device =
    projectEditorial(slug)?.device ??
    (typeSlugs?.includes("mobile-app-development") || /mobile|android|flutter/i.test(media.category || "")
      ? "phone"
      : "browser");
  const categoryLabel = media.category ? resolveCategory(media.category).label : null;
  const bundledCover = defaultProjectMedia({ ...media, slug })?.cover;

  return (
    <div className={caseStudyHref ? "project-cover project-cover-with-controls" : "project-cover"}>
      <ProjectBanner
        {...media}
        coverUrl={bundledCover?.url ?? media.coverUrl}
        coverAlt={bundledCover?.alt ?? media.coverAlt}
        caseStudyHref={caseStudyHref}
        showControls={showControls}
        bannerAspect="16/10"
        fallback={
          <ProjectThumbnail slug={slug} title={media.title} fallback={
            <ProjectPlaceholder
              title={media.title}
              device={device}
              slot={1}
              numeral={numeral}
              categoryLabel={categoryLabel}
              technologies={technologies}
            />
          } />
        }
      />
    </div>
  );
}
