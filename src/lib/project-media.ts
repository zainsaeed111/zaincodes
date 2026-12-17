import { normalizeShowcaseMode, resolveShowcaseSlides, type ShowcaseProject } from "@/lib/showcase";

const foxtInnSlug = "foxtinn-hotel-operations";
const foxtInnPath = `/projects/${foxtInnSlug}`;
export const DEFAULT_FOXTINN_INTERVAL_MS = 5000;

const foxtInnMedia = {
  cover: {
    url: `${foxtInnPath}/cover-web-mobile.webp`,
    alt: "FoxtInn web dashboard alongside the mobile home and schedule screens",
  },
  alternateCovers: [
    ["cover-mobile-first.webp", "FoxtInn mobile housekeeping, time clock and schedule alongside the web time clock"],
    ["cover-mobile-3screens.webp", "FoxtInn mobile app screens: housekeeping, home brief and geofenced time clock"],
    ["cover-web-first.webp", "FoxtInn weekly web schedule alongside the mobile daily schedule"],
  ].map(([file, alt]) => ({ url: `${foxtInnPath}/${file}`, alt })),
  screenshots: [
    ["screens/mobile-home.webp", "FoxtInn mobile home with today's brief and quick actions"],
    ["screens/mobile-schedule.webp", "FoxtInn mobile daily shift schedule"],
    ["screens/mobile-time-clock.webp", "FoxtInn mobile time clock with a geofence map"],
    ["screens/mobile-housekeeping.webp", "FoxtInn mobile Smart Housekeeping dashboard"],
    ["screens/web-dashboard.webp", "FoxtInn web dashboard with today's brief and occupancy"],
    ["screens/web-schedule.webp", "FoxtInn weekly web schedule with shifts by employee"],
    ["screens/web-time-clock.webp", "FoxtInn web time clock with time and attendance rows"],
    ["screens/web-housekeeping.png", "FoxtInn Smart Housekeeping room board and live activity feed"],
  ].map(([file, alt]) => ({ url: `${foxtInnPath}/${file}`, alt })),
};

export function defaultProjectMedia(project: {
  slug: string;
  coverUrl?: string | null;
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
  videoPosterUrl?: string | null;
  showcaseImageOrder?: string[] | null;
  screenshots?: { url: string }[] | null;
}) {
  if (project.slug !== foxtInnSlug || project.coverUrl || project.thumbnailUrl ||
      project.videoUrl || project.videoPosterUrl || project.showcaseImageOrder?.length || project.screenshots?.length) {
    return null;
  }

  return foxtInnMedia;
}

export function resolveHomeProjectShowcase<T extends ShowcaseProject & { slug: string }>(project: T) {
  const bundled = defaultProjectMedia(project);
  const media = bundled ? {
    ...project,
    coverUrl: bundled.cover.url,
    coverAlt: bundled.cover.alt,
    screenshots: bundled.alternateCovers,
    showcaseMode: "slideshow",
    showcaseAutoplay: true,
    slideshowIntervalMs: DEFAULT_FOXTINN_INTERVAL_MS,
    imageFit: "cover",
    scrollPreview: false,
  } : project;
  const mode = normalizeShowcaseMode(media.showcaseMode);
  return { media, canSlide: (mode === "slideshow" || mode === "custom") && resolveShowcaseSlides(media).length > 1 };
}
