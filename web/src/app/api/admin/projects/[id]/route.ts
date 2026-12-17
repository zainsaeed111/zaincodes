import { and, eq, sql } from "drizzle-orm";
import { NextRequest } from "next/server";
import { z } from "zod";
import { ensureSchema, getDb } from "@/db/client";
import { projectImages, projects } from "@/db/schema";
import { guardAdminWrite } from "@/lib/admin-guard";
import { apiError, apiOk, fromZodError, handleRouteError } from "@/lib/http";
import { showcaseFieldsSchema, toFlag } from "@/lib/project-showcase-schema";
import { canonicalizeTypeSlug, slugifyCategory } from "@/lib/project-taxonomy";
import { syncProjectTypeLinks } from "@/lib/project-types";

const patchSchema = z.object({
  slug: z.string().min(1).max(160).optional(),
  title: z.string().min(1).max(200).optional(),
  category: z.string().min(1).max(64).optional(),
  typeSlugs: z.array(z.string().min(1).max(64)).min(1).optional(),
  workContext: z.enum(["personal", "freelance", "client", "organization", "unassigned"]).optional(),
  organizations: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(120),
        url: z.string().trim().max(500).nullable().optional(),
      }),
    )
    .max(10)
    .optional(),
  needsGroupReview: z.union([z.boolean(), z.number()]).optional(),
  categoryIcon: z.string().max(40).nullable().optional(),
  description: z.string().max(1000).nullable().optional(),
  longDescription: z.string().max(8000).nullable().optional(),
  problem: z.string().max(4000).nullable().optional(),
  solution: z.string().max(4000).nullable().optional(),
  architecture: z.string().max(4000).nullable().optional(),
  technologies: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  highlights: z.array(z.string()).optional(),
  coverUrl: z.string().max(1000).nullable().optional(),
  thumbnailUrl: z.string().max(1000).nullable().optional(),
  videoUrl: z.string().max(1000).nullable().optional(),
  previewStyle: z.enum(["banner", "phone", "browser", "stack"]).optional(),
  playStoreLink: z.string().max(1000).nullable().optional(),
  liveLink: z.string().max(1000).nullable().optional(),
  githubLink: z.string().max(1000).nullable().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
  screenshots: z.array(z.string().max(1000)).optional(),
  ...showcaseFieldsSchema,
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await guardAdminWrite(req);
    if (error) return error;
    const { id: idRaw } = await context.params;
    const id = Number(idRaw);
    if (!Number.isFinite(id)) return apiError("BAD_REQUEST", "Invalid project id.");

    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) return fromZodError(parsed.error);

    await ensureSchema();
    const db = getDb();
    const [existing] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (!existing) return apiError("NOT_FOUND", "Project not found.");

    const {
      screenshots,
      category,
      typeSlugs: typeSlugsRaw,
      showcaseAutoplay,
      scrollPreview,
      isFeatured,
      needsGroupReview,
      workContext,
      organizations,
      ...rest
    } = parsed.data;

    let typeSlugs: string[] | undefined;
    if (typeSlugsRaw?.length) {
      typeSlugs = Array.from(
        new Set(typeSlugsRaw.map((s) => canonicalizeTypeSlug(s) || slugifyCategory(s)).filter(Boolean)),
      );
    } else if (category) {
      typeSlugs = [canonicalizeTypeSlug(category) || slugifyCategory(category)];
    }

    if (typeSlugs) {
      await syncProjectTypeLinks(id, typeSlugs);
    }

    const nextNeedsReview =
      needsGroupReview !== undefined
        ? toFlag(needsGroupReview)
        : workContext === "unassigned"
          ? 1
          : workContext
            ? 0
            : existing.needsGroupReview;

    const [updated] = await db
      .update(projects)
      .set({
        ...rest,
        ...(workContext ? { workContext } : {}),
        ...(organizations !== undefined
          ? {
              organizations: organizations.map((o) => ({
                name: o.name.trim(),
                url: o.url?.trim() || null,
              })),
            }
          : {}),
        ...(typeSlugs ? { category: typeSlugs[0] } : category ? { category: slugifyCategory(category) || existing.category } : {}),
        ...(showcaseAutoplay !== undefined ? { showcaseAutoplay: toFlag(showcaseAutoplay) } : {}),
        ...(scrollPreview !== undefined ? { scrollPreview: toFlag(scrollPreview) } : {}),
        ...(isFeatured !== undefined ? { isFeatured: toFlag(isFeatured) } : {}),
        needsGroupReview: nextNeedsReview,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    // Replace the gallery in one statement so a failed insert leaves the previous images intact.
    if (screenshots) {
      await db.execute(sql`
        WITH removed AS (
          DELETE FROM ${projectImages} WHERE ${projectImages.projectId} = ${id}
        )
        INSERT INTO ${projectImages} (project_id, url, alt, sort_order, is_cover)
        SELECT ${id}::int, image.url, ${updated.title} || ' ' || image.position,
          (image.position - 1)::int, image.position = 1
        FROM jsonb_array_elements_text(${JSON.stringify(screenshots)}::jsonb)
          WITH ORDINALITY AS image(url, position)
      `);
    }

    const { revalidateSiteSurfaces } = await import("@/lib/cms-revalidate");
    revalidateSiteSurfaces({ projectSlug: updated.slug });
    return apiOk({ project: { ...updated, typeSlugs: typeSlugs || undefined } });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await guardAdminWrite(req);
    if (error) return error;
    const { id: idRaw } = await context.params;
    const id = Number(idRaw);
    if (!Number.isFinite(id)) return apiError("BAD_REQUEST", "Invalid project id.");

    await ensureSchema();
    const db = getDb();
    const deleted = await db.delete(projects).where(and(eq(projects.id, id))).returning();
    if (!deleted.length) return apiError("NOT_FOUND", "Project not found.");
    const { revalidateSiteSurfaces } = await import("@/lib/cms-revalidate");
    revalidateSiteSurfaces({ projectSlug: deleted[0].slug });
    return apiOk({ deleted: true, id });
  } catch (err) {
    return handleRouteError(err);
  }
}
