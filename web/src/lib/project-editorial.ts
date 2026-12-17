import { normalizeWorkContext, WORK_CONTEXTS } from "@/lib/project-taxonomy";

const entries = [
  {
    slug: "beep",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Built a multi-role ride-sharing and food-delivery Flutter app with Riverpod, go_router, Dio, Socket.IO and a Next.js operations console.",
    service: "flutter-app-development",
    device: "phone",
  },
  {
    slug: "campus-insight-ii-skans",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to secure video playback, signed-URL content delivery, FLAG_SECURE screen capture protection and offline downloads. Reported 10K+ Google Play downloads.",
    service: "android-app-development",
    device: "phone",
    store: "https://play.google.com/store/apps/details?id=com.dev.skanscampus",
    storeLabel: "Google Play",
  },
  {
    slug: "foxtinn-hotel-operations",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to mobile and web operational workflows using React Native, Expo, React and Next.js for hotel teams.",
    service: "react-native-development",
    device: "browser",
    liveLabel: "Visit FoxtInn",
    store: "https://play.google.com/store/apps/details?id=com.foxtcon.foxtinn",
    storeLabel: "Google Play",
  },
  {
    slug: "foxtserve",
    folder: "foxtserve-property-services",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to application features across Flutter, React and Cloudflare for a multi-role property services platform.",
    service: "web-app-development",
    device: "browser",
    liveLabel: "Visit FoxtServe",
  },
  {
    slug: "baby-sos-childcare",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to marketplace workflows, state management and Stripe payment integration using GetX and MVVM.",
    service: "flutter-app-development",
    device: "phone",
    liveLabel: "Visit BabySOS",
    store: "https://apps.apple.com/us/app/babysos-childcare-on-demand/id6785345774",
    storeLabel: "App Store",
  },
  {
    slug: "rabbet-paylink-fintech",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to native Android application workflows for a fintech application with reported 1K+ Google Play downloads.",
    service: "android-app-development",
    device: "phone",
    store: "https://play.google.com/store/apps/details?id=com.raabett.paylink_android",
    storeLabel: "Google Play",
  },
  {
    slug: "parrotpal-ai-calorie-tracker",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Worked on calorie-tracking and ZXing barcode-scanning features for an Android nutrition application.",
    service: "android-app-development",
    device: "phone",
  },
  {
    slug: "forsa-multivendor-ecommerce",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to buyer and vendor mobile workflows in an Android multi-vendor e-commerce application.",
    service: "android-app-development",
    device: "phone",
  },
  {
    slug: "jkl-therapy-medical",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to mobile healthcare features and Provider-based state management in Flutter.",
    service: "flutter-app-development",
    device: "phone",
  },
  {
    slug: "flutter-web-ecommerce",
    organization: "Kodex Technologies",
    role: "My contributions",
    outcome:
      "Contributed to responsive shopping interfaces developed with Flutter Web.",
    service: "web-app-development",
    device: "browser",
  },
] as const;

type EditorialProject = {
  slug: string;
  folder?: string;
  organization?: string;
  role: string;
  outcome: string;
  service: string;
  device: "phone" | "browser";
  liveLabel?: string;
  store?: string;
  storeLabel?: string;
};

const bySlug = new Map<string, EditorialProject>(entries.map((entry) => [entry.slug, entry]));
const galleryOrder = new Map<string, number>(entries.map(({ slug }, index) => [slug, index]));
const homeOrder = new Map([
  ["beep", 0],
  ["campus-insight-ii-skans", 1],
  ["foxtinn-hotel-operations", 2],
  ["foxtserve", 3],
  ["baby-sos-childcare", 4],
]);

const homeGroups = [
  {
    id: "kodex",
    label: "Featured client & company projects",
    detail: "Production mobile apps and web platforms across Android, Flutter, React Native and Next.js.",
  },
  ...WORK_CONTEXTS.map(({ id, label, blurb }) => ({ id, label, detail: blurb })),
  { id: "unassigned", label: "Other work", detail: null },
];

export function selectFeaturedWork<T extends { slug: string; isFeatured?: number | null; workContext?: string | null }>(
  projects: T[],
) {
  const featured = projects.filter(({ isFeatured }) => Number(isFeatured) === 1);
  const candidates = featured.length ? featured : projects.slice(0, 4);
  const ordered = [...candidates].sort(
    (a, b) => (homeOrder.get(a.slug) ?? homeOrder.size) - (homeOrder.get(b.slug) ?? homeOrder.size),
  );
  const groups = homeGroups.map((group) => ({ ...group, projects: [] as T[] }));
  for (const project of ordered) {
    const id =
      projectEditorial(project.slug)?.organization === "Kodex Technologies"
        ? "kodex"
        : normalizeWorkContext(project.workContext);
    groups.find((group) => group.id === id)?.projects.push(project);
  }
  return groups.filter(({ projects }) => projects.length);
}

export function projectEditorial(slug: string) {
  return bySlug.get(slug);
}

export function projectAppStoreLine(description?: string | null) {
  return description?.match(/^App Store:[ \t]*(https:\/\/apps\.apple\.com\/[^\s]+)[ \t]*$/m);
}

export function orderGallery<T extends { slug: string }>(projects: T[]): T[] {
  return [...projects].sort(
    (first, second) => (galleryOrder.get(first.slug) ?? entries.length) - (galleryOrder.get(second.slug) ?? entries.length),
  );
}

export function projectSlotUrl(slug: string, slot: number) {
  const entry = projectEditorial(slug);
  return entry ? `/projects/${entry.folder || entry.slug}/thumb-${slot}.svg` : null;
}

type ProjectImage = { url: string; alt?: string | null };

export function arrangeProjectMedia(slug: string, cover: ProjectImage | null, screenshots: ProjectImage[]) {
  const placeholder = projectSlotUrl(slug, 1);
  const slots: Array<ProjectImage | null> = placeholder ? [null, null, null] : [];
  const rest = [];
  if (cover) slots[0] = cover;

  for (const image of screenshots) {
    if (image.url === cover?.url) continue;
    const path = image.url.split("?")[0];
    const match = path.match(/\/thumb-([1-3])\.[^/]+$/);
    const index = match && placeholder && path.startsWith(placeholder.slice(0, -11)) ? Number(match[1]) - 1 : -1;
    if (index >= 0 && !slots[index]) slots[index] = image;
    else rest.push(image);
  }
  for (const image of rest) {
    const empty = slots.indexOf(null, 1);
    if (empty >= 0) slots[empty] = image;
    else slots.push(image);
  }
  return slots;
}
