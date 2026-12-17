import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { and, count, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { ensureSchema, getPGlite, hasExternalPostgres } from "../src/db/client";
import {
  aboutContent,
  contactContent,
  educationEntries,
  experienceEntries,
  heroContent,
  projectImages,
  projectTypeLinks,
  projectTypes,
  projects,
  seoEntries,
  services,
  siteSettings,
  skillCategories,
  skills,
  socialLinks,
  users,
} from "../src/db/schema";
import { hashPassword } from "../src/lib/auth";
import { canonicalizeTypeSlug } from "../src/lib/project-taxonomy";
import { isProjectLink } from "../src/lib/url";

type SeedProject = {
  id: number;
  slug: string;
  title: string;
  category: string;
  typeSlugs?: string[];
  workContext?: "client" | "personal" | "freelance" | "organization" | "unassigned";
  status?: "published" | "draft";
  isFeatured?: boolean;
  sortOrder?: number;
  image?: string;
  imageFit?: "cover" | "contain";
  thumbnail?: string;
  description?: string;
  longDescription?: string;
  problem?: string;
  solution?: string;
  architecture?: string;
  technologies?: string[];
  features?: string[];
  highlights?: string[];
  screenshots?: string[];
  playStoreLink?: string;
  githubLink?: string;
  liveLink?: string;
  videoUrl?: string;
};

type PortfolioJson = {
  heroData: {
    title: string;
    greeting: string;
    description: string;
    badge: string;
    avatarUrl?: string;
    statApps: number;
    statYears: number;
    statSatisfaction: number;
  };
  aboutData: {
    subtitle: string;
    introTitle: string;
    introText: string;
    location?: string;
    email?: string;
    phone?: string;
    company?: string;
    experience?: string;
    education?: string;
    techStack?: Array<{ name: string; icon?: string; color?: string }>;
  };
  skillsData: Array<{
    title: string;
    icon?: string;
    skills: Array<{ name: string; level: number; color?: string }>;
  }>;
  contactData: { email: string; phone: string; location: string };
  socialLinks: Array<{ name: string; icon?: string; url: string }>;
  portfolioProjects: SeedProject[];
  /** Next.js CMS entries, including drafts that the legacy CRA cannot hide. */
  cmsProjects?: SeedProject[];
  resumeLink?: string;
  siteTheme?: string;
};

function projectLinks(project: SeedProject) {
  return {
    playStoreLink: isProjectLink(project.playStoreLink) ? project.playStoreLink.trim() : null,
    liveLink: isProjectLink(project.liveLink) ? project.liveLink.trim() : null,
    githubLink: isProjectLink(project.githubLink, "githubLink") ? project.githubLink.trim() : null,
  };
}

async function main() {
  if (hasExternalPostgres()) {
    throw new Error("Seeding is local PGlite only. Unset DATABASE_URL before running this script.");
  }

  const { values, positionals } = parseArgs({
    options: { "force-links": { type: "boolean" } },
    allowPositionals: true,
  });
  const forceLinks = values["force-links"];
  const slugs = [...new Set(positionals)];
  if (Boolean(forceLinks) !== (slugs.length > 0)) {
    throw new Error("Usage: npm run seed -- --force-links <slug> [<slug> ...]");
  }

  const jsonPath =
    process.env.PORTFOLIO_JSON_PATH ||
    path.resolve(__dirname, "..", "..", "src", "data", "portfolioData.json");

  if (!fs.existsSync(jsonPath)) {
    throw new Error(`portfolioData.json not found at ${jsonPath}`);
  }

  const data = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as PortfolioJson;
  const seedProjects = [...data.portfolioProjects, ...(data.cmsProjects ?? [])];
  const selectedProjects = slugs.map((slug) => {
    const project = seedProjects.find((entry) => entry.slug === slug);
    if (!project) throw new Error(`No seed project with slug "${slug}".`);
    return project;
  });
  const local = getPGlite();
  const db = drizzle(local);

  if (forceLinks) {
    await db.transaction(async (tx) => {
      for (const project of selectedProjects) {
        const [updated] = await tx
          .update(projects)
          .set(projectLinks(project))
          .where(eq(projects.slug, project.slug))
          .returning({ id: projects.id });
        if (!updated) throw new Error(`No local project with slug "${project.slug}".`);
      }
    });
    console.log(`Updated link fields for: ${slugs.join(", ")}`);
    await local.close();
    return;
  }

  // Initialize an empty local database without running migrations over existing CMS rows.
  const { rows: [localSchema] } = await local.query<{ projects: string | null }>(
    "SELECT to_regclass('public.projects') AS projects",
  );
  if (!localSchema.projects) await ensureSchema({ resolveBindings: false });

  const adminEmail = (process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@zaincodes.local").toLowerCase();
  const existingAdmins = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
  if (!existingAdmins.length) {
    const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD;
    if (!adminPassword || adminPassword.length < 12) {
      throw new Error("Set ADMIN_BOOTSTRAP_PASSWORD in web/.env.local (min 12 chars) to create the local admin.");
    }
    await db.insert(users).values({
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      role: "admin",
    }).onConflictDoNothing({ target: users.email });
    console.log(`Created admin user: ${adminEmail}`);
  }

  // Site settings singleton
  const settingsRows = await db.select().from(siteSettings).limit(1);
  const settingsValues = {
    brandName: "ZainCodes",
    theme: data.siteTheme || "dark",
    whatsappE164: data.contactData.phone?.replace(/[^\d+]/g, "") || null,
    footerBlurb:
      "Software Engineer building mobile apps (Flutter & Android Kotlin), web admin backends, and micro-SaaS products. Available remotely worldwide.",
    resumeLink: data.resumeLink || "",
    updatedAt: new Date(),
  };
  if (!settingsRows.length) {
    await db.insert(siteSettings).values(settingsValues);
  }

  const heroRows = await db.select({ id: heroContent.id }).from(heroContent).limit(1);
  if (!heroRows.length) {
    const hero = data.heroData;
    await db.insert(heroContent).values({
      badge: hero.badge || "Available for Web, Full-Stack & Mobile Projects",
      badgeEnabled: 1,
      greeting: hero.greeting,
      title: hero.title,
      description: hero.description,
      avatarUrl: hero.avatarUrl || "/Profile.webp",
      statApps: hero.statApps,
      statYears: hero.statYears,
      statSatisfaction: hero.statSatisfaction,
    });
  }

  const aboutRows = await db.select().from(aboutContent).limit(1);
  const aboutValues = {
    subtitle: data.aboutData.subtitle,
    introTitle: data.aboutData.introTitle,
    introText: data.aboutData.introText,
    location: data.aboutData.location,
    email: data.aboutData.email,
    phone: data.aboutData.phone,
    company: data.aboutData.company,
    experienceSummary: data.aboutData.experience,
    educationSummary: data.aboutData.education,
    techStack: data.aboutData.techStack || [],
    updatedAt: new Date(),
  };
  if (!aboutRows.length) {
    await db.insert(aboutContent).values(aboutValues);
  }

  const contactRows = await db.select().from(contactContent).limit(1);
  const contactValues = {
    email: data.contactData.email,
    phone: data.contactData.phone,
    location: data.contactData.location,
    updatedAt: new Date(),
  };
  if (!contactRows.length) {
    await db.insert(contactContent).values(contactValues);
  }

  // Bootstrap experience and education from summaries when the tables are empty.
  const [{ value: expCount }] = await db.select({ value: count() }).from(experienceEntries);
  if (expCount === 0 && data.aboutData.experience) {
    await db.insert(experienceEntries).values({
      title: "Mobile Application Developer",
      company: data.aboutData.company || null,
      location: data.aboutData.location || null,
      summary: data.aboutData.experience,
      sortOrder: 0,
    });
  }
  const [{ value: eduCount }] = await db.select({ value: count() }).from(educationEntries);
  if (eduCount === 0 && data.aboutData.education) {
    await db.insert(educationEntries).values({
      school: data.aboutData.education,
      degree: "BS Computer Science",
      summary: data.aboutData.education,
      sortOrder: 0,
    });
  }

  // Bootstrap social links only when the table is empty.
  const [{ value: socialCount }] = await db.select({ value: count() }).from(socialLinks);
  if (socialCount === 0 && data.socialLinks?.length) {
    await db.insert(socialLinks).values(
      data.socialLinks.map((s, idx) => ({
        name: s.name,
        icon: s.icon,
        url: s.url,
        sortOrder: idx,
      })),
    );
  }

  // Skills: seed only when empty
  const [{ value: skillCatCount }] = await db.select({ value: count() }).from(skillCategories);
  if (skillCatCount === 0) {
    for (const [catIdx, cat] of data.skillsData.entries()) {
      const [inserted] = await db
        .insert(skillCategories)
        .values({ title: cat.title, icon: cat.icon, sortOrder: catIdx })
        .returning();
      if (cat.skills?.length) {
        await db.insert(skills).values(
          cat.skills.map((skill, skillIdx) => ({
            categoryId: inserted.id,
            name: skill.name,
            level: skill.level,
            color: skill.color,
            sortOrder: skillIdx,
          })),
        );
      }
    }
  }

  // Bootstrap missing services (canonical copy also in services-content.ts).
  const defaultServices = [
    {
      slug: "web-development",
      title: "Web Development",
      summary: "Product sites and customer-facing interfaces with clear hierarchy and maintainable structure.",
      body: "Marketing sites, dashboards, and customer-facing web apps with accessibility and SEO in delivery.",
      capabilities: ["Next.js / React", "Responsive UI", "SEO foundations"],
    },
    {
      slug: "full-stack-development",
      title: "Full-Stack Development",
      summary: "APIs, auth, data models, and clients designed as one coherent product system.",
      body: "Coherent UI/API contracts, reliable authentication, and data models matched to real workflows.",
      capabilities: ["API design", "Auth & sessions", "Data modeling"],
    },
    {
      slug: "mobile-app-development",
      title: "Mobile App Development",
      summary: "Android and Flutter applications from architecture through store-ready release.",
      body: "Native Android and Flutter apps with clean architecture, API integration, and store hygiene.",
      capabilities: ["Android", "Flutter", "Store readiness"],
    },
    {
      slug: "custom-software-development",
      title: "Custom Software Development",
      summary: "Software shaped around your workflows, integrations, and operational constraints.",
      body: "Internal tools, workflow systems, and productized services with honest scope and maintainable code.",
      capabilities: ["Internal tools", "Integrations", "Admin portals"],
    },
    {
      slug: "desktop-application-development",
      title: "Desktop Application Development",
      summary: "Desktop clients and companion tools when a browser or phone is not the right surface.",
      body: "Desktop-oriented work as part of a broader product system — utilities and operator tools beside web/mobile.",
      capabilities: ["Companion clients", "Offline-first", "OS workflows"],
    },
    {
      slug: "flutter-development",
      title: "Flutter Development",
      summary: "Cross-platform Flutter apps with careful state management and native-quality UI.",
      body: "Consistent UI across Android and iOS with maintainable module boundaries and API integration.",
      capabilities: ["Flutter", "State management", "Cross-platform UI"],
    },
    {
      slug: "android-development",
      title: "Android Development",
      summary: "Native Android engineering with Kotlin/Java, Jetpack, and production resilience.",
      body: "MVVM/Clean Architecture, Jetpack components, and pragmatic legacy Java interop when needed.",
      capabilities: ["Kotlin", "Jetpack", "Play Store"],
    },
  ];
  for (const [idx, svc] of defaultServices.entries()) {
    const values = {
      title: svc.title,
      summary: svc.summary,
      body: svc.body,
      capabilities: svc.capabilities,
      href: null as string | null,
      status: "published" as const,
      sortOrder: idx,
      updatedAt: new Date(),
    };
    await db.insert(services).values({ slug: svc.slug, ...values })
      .onConflictDoNothing({ target: services.slug });
  }

  // Insert each new project with its type assignments, media, and SEO.
  let insertedProjects = 0;
  for (const [idx, project] of seedProjects.entries()) {
    const looksClient = /skans|institute|client|company|store|campus|insight/i.test(
      `${project.title} ${project.description || ""}`,
    );
    const workContext = project.workContext ?? (looksClient ? "client" : "personal");
    const typeSlugs = [...new Set(project.typeSlugs?.map(canonicalizeTypeSlug).filter(Boolean))];
    const status = project.status ?? "published";
    const payload = {
      legacyId: project.id,
      slug: project.slug,
      title: project.title,
      category: typeSlugs[0] ?? project.category,
      workContext,
      needsGroupReview: Number(workContext === "unassigned"),
      description: project.description,
      longDescription: project.longDescription,
      problem: project.problem,
      solution: project.solution,
      architecture: project.architecture,
      technologies: project.technologies || [],
      features: project.features || [],
      highlights: project.highlights || [],
      coverUrl: project.image || project.thumbnail,
      thumbnailUrl: project.thumbnail || project.image,
      imageFit: project.imageFit,
      videoUrl: project.videoUrl || null,
      ...projectLinks(project),
      status,
      isFeatured: Number(status === "published" && Boolean(project.isFeatured)),
      sortOrder: project.sortOrder ?? idx,
      updatedAt: new Date(),
    };

    const inserted = await db.transaction(async (tx) => {
      const [row] = await tx.insert(projects).values(payload)
        .onConflictDoNothing({ target: projects.slug })
        .returning({ id: projects.id });
      if (!row) return false;

      if (typeSlugs.length) {
        const catalog = await tx.select({ id: projectTypes.id, slug: projectTypes.slug }).from(projectTypes)
          .where(inArray(projectTypes.slug, typeSlugs));
        const typeIds = new Map(catalog.map((type) => [type.slug, type.id]));
        await tx.insert(projectTypeLinks).values(typeSlugs.map((slug, sortOrder) => {
          const typeId = typeIds.get(slug);
          if (typeId == null) throw new Error(`Unknown project type "${slug}" for "${project.slug}".`);
          return { projectId: row.id, typeId, sortOrder };
        }));
      }

      const shots = Array.isArray(project.screenshots) ? project.screenshots : [];
      const imageUrls = [project.thumbnail || project.image, project.image, ...shots].filter(
        (u, i, arr): u is string => Boolean(u) && arr.indexOf(u) === i,
      );
      if (imageUrls.length) {
        await tx.insert(projectImages).values(
          imageUrls.map((url, imageIdx) => ({
            projectId: row.id,
            url,
            alt: `${project.title} screenshot ${imageIdx + 1}`,
            sortOrder: imageIdx,
            isCover: imageIdx === 0,
          })),
        );
      }

      const [existingSeo] = await tx.select({ id: seoEntries.id }).from(seoEntries)
        .where(and(eq(seoEntries.entityType, "project"), eq(seoEntries.entityKey, project.slug)))
        .limit(1);
      if (!existingSeo) {
        await tx.insert(seoEntries).values({
          entityType: "project",
          entityKey: project.slug,
          title: `${project.title} | ZainCodes Case Study`,
          description: project.description || project.longDescription || "",
          canonicalUrl: `/portfolio/${project.slug}`,
          ogImageUrl: project.image || project.thumbnail || null,
        });
      }
      return true;
    });
    if (inserted) insertedProjects += 1;
  }

  console.log(`Inserted ${insertedProjects} missing projects into local PGlite.`);
  await local.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
