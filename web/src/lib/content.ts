import { and, asc, eq, inArray } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db/client";
import {
  aboutContent,
  contactContent,
  educationEntries,
  experienceEntries,
  heroContent,
  projectImages,
  projects,
  resumeAssets,
  seoEntries,
  services,
  siteSettings,
  skillCategories,
  skills,
  socialLinks,
} from "@/db/schema";
import { listProjectTypes, loadTypeSlugsForProjects } from "@/lib/project-types";
import { canonicalizeTypeSlug } from "@/lib/project-taxonomy";
import { CACHE_TAGS, cachedPublic } from "@/lib/cache";
import { APPROVED_PROJECTS } from "@/db/spec-sync";

async function getHomeContentUncached() {
  await ensureSchema();
  const db = getDb();

  const [[settings], [hero], [about], [contact], social, experience, education, categories, skillRows] =
    await Promise.all([
      db.select().from(siteSettings).limit(1),
      db.select().from(heroContent).limit(1),
      db.select().from(aboutContent).limit(1),
      db.select().from(contactContent).limit(1),
      db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder)),
      db.select().from(experienceEntries).orderBy(asc(experienceEntries.sortOrder)),
      db.select().from(educationEntries).orderBy(asc(educationEntries.sortOrder)),
      db.select().from(skillCategories).orderBy(asc(skillCategories.sortOrder)),
      db.select().from(skills).orderBy(asc(skills.sortOrder)),
    ]);
  const featuredProjects = await db
    .select()
    .from(projects)
    .where(and(eq(projects.status, "published"), eq(projects.isFeatured, 1)))
    .orderBy(asc(projects.sortOrder), asc(projects.id))
    .limit(8);

  const fallbackProjects =
    featuredProjects.length > 0
      ? featuredProjects
      : await db
          .select()
          .from(projects)
          .where(eq(projects.status, "published"))
          .orderBy(asc(projects.sortOrder), asc(projects.id))
          .limit(6);

  const homeProjectIds = fallbackProjects.map((p) => p.id);
  const homeImages = homeProjectIds.length ? await db.select({
    projectId: projectImages.projectId,
    url: projectImages.url,
    alt: projectImages.alt,
  }).from(projectImages).where(inArray(projectImages.projectId, homeProjectIds))
    .orderBy(asc(projectImages.sortOrder), asc(projectImages.id)) : [];
  const homeTypeMap = await loadTypeSlugsForProjects(homeProjectIds);
  const projectTypes = await listProjectTypes();

  const [currentResume] = await db
    .select()
    .from(resumeAssets)
    .where(eq(resumeAssets.isCurrent, true))
    .limit(1);

  return {
    settings: settings || null,
    hero: hero || null,
    about: about || null,
    contact: contact || null,
    social,
    experience,
    education,
    skills: categories.map((cat) => ({
      ...cat,
      skills: skillRows.filter((s) => s.categoryId === cat.id),
    })),
    featuredProjects: fallbackProjects.map((project) => {
      const typeSlugs = homeTypeMap.get(project.id) || [canonicalizeTypeSlug(project.category)];
      return {
        id: project.id,
        slug: project.slug,
        title: project.title,
        category: typeSlugs[0] || project.category,
        workContext: project.workContext || "unassigned",
        organizations: (project.organizations as Array<{ name: string; url?: string | null }> | null) || [],
        categoryIcon: project.categoryIcon || null,
        needsGroupReview: project.needsGroupReview ?? 0,
        typeSlugs,
        description: project.description,
        coverUrl: project.coverUrl,
        thumbnailUrl: project.thumbnailUrl,
        videoUrl: project.videoUrl,
        videoPosterUrl: project.videoPosterUrl || null,
        previewStyle: project.previewStyle || "banner",
        showcaseMode: project.showcaseMode || "static",
        showcaseAutoplay: project.showcaseAutoplay ?? 1,
        slideshowIntervalMs: project.slideshowIntervalMs ?? 4200,
        imageFit: project.imageFit || "cover",
        bannerAspect: project.bannerAspect || "16/10",
        scrollPreview: project.scrollPreview ?? 0,
        showcaseImageOrder: (project.showcaseImageOrder as string[] | null) || [],
        screenshots: homeImages.filter((image) => image.projectId === project.id),
        isFeatured: project.isFeatured ?? 0,
        technologies: project.technologies,
        problem: project.problem,
        solution: project.solution,
        architecture: project.architecture,
        githubLink: project.githubLink,
        liveLink: project.liveLink,
        playStoreLink: project.playStoreLink,
      };
    }),
    projectTypes,
    resume: currentResume
      ? {
          id: currentResume.id,
          filename: currentResume.filename,
          url: `/api/resume`,
          bytes: currentResume.bytes,
        }
      : null,
  };
}

function fallbackProjects() {
  return APPROVED_PROJECTS.map((project, index) => ({
    id: -(index + 1),
    slug: project.slug,
    title: project.title,
    category: project.category,
    workContext: "unassigned",
    organizations: [] as Array<{ name: string; url?: string | null }>,
    categoryIcon: null,
    needsGroupReview: 0,
    typeSlugs: project.typeSlugs,
    projectTypes: [] as never[],
    description: project.description,
    longDescription: project.longDescription,
    problem: project.problem,
    solution: project.solution,
    architecture: project.architecture,
    technologies: project.technologies,
    features: project.features,
    highlights: project.highlights,
    coverUrl: null,
    thumbnailUrl: null,
    videoUrl: null,
    videoPosterUrl: null,
    previewStyle: "banner",
    showcaseMode: "static",
    showcaseAutoplay: 1,
    slideshowIntervalMs: 4200,
    imageFit: "cover",
    bannerAspect: "16/10",
    scrollPreview: 0,
    showcaseImageOrder: [] as string[],
    isFeatured: project.isFeatured,
    playStoreLink: project.playStoreLink,
    liveLink: project.liveLink,
    githubLink: null,
    screenshots: [] as never[],
  }));
}

async function listPublishedProjectsUncached() {
  try {
    const projects = await listPublishedProjectsFromDb();
    // Neon paused/empty must never render an empty (soft-404) /projects page.
    return projects.length ? projects : fallbackProjects();
  } catch {
    return fallbackProjects();
  }
}

async function listPublishedProjectsFromDb() {
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.status, "published"))
    .orderBy(asc(projects.sortOrder), asc(projects.id));
  const images = await db.select().from(projectImages).orderBy(asc(projectImages.sortOrder));
  const typeMap = await loadTypeSlugsForProjects(rows.map((r) => r.id));
  const types = await listProjectTypes({ includeDisabled: true });

  return rows.map((project) => {
    const typeSlugs =
      typeMap.get(project.id) || [canonicalizeTypeSlug(project.category) || project.category].filter(Boolean);
    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      category: typeSlugs[0] || project.category,
      workContext: project.workContext || "unassigned",
      organizations: (project.organizations as Array<{ name: string; url?: string | null }> | null) || [],
      categoryIcon: project.categoryIcon || null,
      needsGroupReview: project.needsGroupReview ?? 0,
      typeSlugs,
      projectTypes: types.filter((t) => typeSlugs.includes(t.slug)),
      description: project.description,
      longDescription: project.longDescription,
      problem: project.problem,
      solution: project.solution,
      architecture: project.architecture,
      technologies: project.technologies,
      features: project.features,
      highlights: project.highlights,
      coverUrl: project.coverUrl,
      thumbnailUrl: project.thumbnailUrl,
      videoUrl: project.videoUrl,
      videoPosterUrl: project.videoPosterUrl || null,
      previewStyle: project.previewStyle || "banner",
      showcaseMode: project.showcaseMode || "static",
      showcaseAutoplay: project.showcaseAutoplay ?? 1,
      slideshowIntervalMs: project.slideshowIntervalMs ?? 4200,
      imageFit: project.imageFit || "cover",
      bannerAspect: project.bannerAspect || "16/10",
      scrollPreview: project.scrollPreview ?? 0,
      showcaseImageOrder: (project.showcaseImageOrder as string[] | null) || [],
      isFeatured: project.isFeatured ?? 0,
      playStoreLink: project.playStoreLink,
      liveLink: project.liveLink,
      githubLink: project.githubLink,
      screenshots: images
        .filter((img) => img.projectId === project.id)
        .map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          sortOrder: img.sortOrder,
          isCover: img.isCover,
        })),
    };
  });
}

async function listEnabledProjectTypesUncached() {
  try {
    return await listProjectTypes();
  } catch {
    return [];
  }
}

async function getProjectBySlugUncached(slug: string) {
  const all = await listPublishedProjectsUncached();
  return all.find((p) => p.slug === slug) || null;
}

async function listPublishedServicesUncached() {
  await ensureSchema();
  const db = getDb();
  return db
    .select()
    .from(services)
    .where(eq(services.status, "published"))
    .orderBy(asc(services.sortOrder));
}

async function getSeoUncached(entityType: string, entityKey: string) {
  await ensureSchema();
  const db = getDb();
  const [row] = await db
    .select()
    .from(seoEntries)
    .where(and(eq(seoEntries.entityType, entityType), eq(seoEntries.entityKey, entityKey)))
    .limit(1);
  return row || null;
}

/** Cached public reads — admin mutations invalidate tags (instant-live). */
export const getHomeContent = cachedPublic(getHomeContentUncached, "home-content", [CACHE_TAGS.site, CACHE_TAGS.projects]);
export const listPublishedProjects = cachedPublic(listPublishedProjectsUncached, "published-projects-v2", [CACHE_TAGS.projects]);
export const listEnabledProjectTypes = cachedPublic(listEnabledProjectTypesUncached, "project-types", [CACHE_TAGS.projects]);
export const getProjectBySlug = cachedPublic(getProjectBySlugUncached, "project-by-slug", [CACHE_TAGS.projects]);
export const listPublishedServices = cachedPublic(listPublishedServicesUncached, "published-services", [CACHE_TAGS.services]);
export const getSeo = cachedPublic(getSeoUncached, "seo-entry", [CACHE_TAGS.site]);
/** Fresh read for admin editor (never cached). */
export const getHomeContentFresh = getHomeContentUncached;
