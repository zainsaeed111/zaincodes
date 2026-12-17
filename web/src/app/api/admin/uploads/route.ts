import { NextRequest } from "next/server";
import { z } from "zod";
import { ensureSchema, getDb, querySql } from "@/db/client";
import { resumeAssets } from "@/db/schema";
import { requireAdminMutation } from "@/lib/auth";
import { apiError, apiOk, handleRouteError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { ALLOWED_UPLOADS, getStorage, isPdfBuffer, type StorageKind } from "@/lib/storage";
import { eq } from "drizzle-orm";
import { compressUploadedImage } from "@/lib/images/compress";
import { shouldStoreMediaInDb, storeMediaAssetDurably } from "@/lib/storage/db-media";
import { storageDriverName } from "@/lib/storage";

const kindSchema = z.enum(["resumes", "projects", "blog", "brand"]);

export async function POST(req: NextRequest) {
  try {
    const { session, csrfOk } = await requireAdminMutation(req);
    if (!session) return apiError("UNAUTHORIZED", "Unauthorized");
    if (!csrfOk) return apiError("FORBIDDEN", "CSRF validation failed.");

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limited = rateLimit(`upload:${session.sub}:${ip}`, 20, 60 * 1000);
    if (!limited.allowed) return apiError("RATE_LIMITED", "Upload rate limit exceeded.");

    const form = await req.formData();
    const kindRaw = String(form.get("kind") || "");
    const kindParsed = kindSchema.safeParse(kindRaw);
    if (!kindParsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid upload kind.");
    }
    const kind = kindParsed.data as StorageKind;
    const file = form.get("file");
    if (!(file instanceof File)) {
      return apiError("BAD_REQUEST", "Missing file field.");
    }

    const rules = ALLOWED_UPLOADS[kind];
    if (!rules.mimeTypes.includes(file.type)) {
      return apiError("VALIDATION_ERROR", `MIME type ${file.type || "unknown"} not allowed for ${kind}.`);
    }
    const imageMax = 8 * 1024 * 1024;
    const isVideo = file.type.startsWith("video/");
    const maxBytes = kind === "projects" && isVideo ? rules.maxBytes : kind === "projects" ? imageMax : rules.maxBytes;
    if (file.size > maxBytes) {
      return apiError(
        "VALIDATION_ERROR",
        isVideo
          ? `Video exceeds ${Math.round(maxBytes / (1024 * 1024))}MB limit.`
          : `File exceeds ${Math.round(maxBytes / (1024 * 1024))}MB limit.`,
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (kind === "resumes" && !isPdfBuffer(buffer)) {
      return apiError("VALIDATION_ERROR", "Resume must be a valid PDF (magic bytes).");
    }

    // Always optimize raster images server-side (free, in-process):
    // resize + WebP + metadata strip. SVG/GIF/PDF/video pass through,
    // and any compression failure falls back to the original file.
    const optimized = await compressUploadedImage(kind, file.name || "upload.bin", buffer, file.type);

    const storage = getStorage();
    const stored = await storage.put(kind, optimized.filename, optimized.data, optimized.mimeType);

    await ensureSchema();
    const db = getDb();
    const baseValues = {
      storageKey: stored.key,
      filename: stored.filename,
      mimeType: stored.mimeType,
      bytes: stored.bytes,
      kind,
    };
    // Durable copy: local disk is wiped on Hostinger redeploy. Never let
    // the DB copy fail the upload (missing column / Neon suspended):
    // self-heal, then metadata-only, then local-only with a warning.
    const durable = await storeMediaAssetDurably({
      wantData: shouldStoreMediaInDb(
        storageDriverName(),
        optimized.mimeType,
        optimized.data.byteLength,
      ),
      insertWithData: async () => {
        // Raw decode(hex): a Buffer param JSON-serializes badly over
        // Neon HTTP, and PGlite rejects hex strings for bytea params.
        await querySql(
          `INSERT INTO media_assets (storage_key, filename, mime_type, bytes, kind, data)
           VALUES ($1, $2, $3, $4, $5, decode($6, 'hex'))`,
          [
            baseValues.storageKey,
            baseValues.filename,
            baseValues.mimeType,
            baseValues.bytes,
            baseValues.kind,
            optimized.data.toString("hex"),
          ],
        );
      },
      insertWithoutData: async () => {
        // Raw SQL without the `data` column: a Drizzle insert still lists
        // it (as DEFAULT), which fails on a pre-migration schema.
        await querySql(
          `INSERT INTO media_assets (storage_key, filename, mime_type, bytes, kind)
           VALUES ($1, $2, $3, $4, $5)`,
          [baseValues.storageKey, baseValues.filename, baseValues.mimeType, baseValues.bytes, baseValues.kind],
        );
      },
    });

    const uploaded = {
      key: stored.key,
      url: stored.publicPath,
      filename: stored.filename,
      bytes: stored.bytes,
      mimeType: stored.mimeType,
      kind,
      optimized: optimized.optimized,
      originalBytes: optimized.originalBytes,
      durable: durable.durable,
      ...(durable.warning ? { warning: durable.warning } : {}),
    };

    if (kind === "resumes") {
      try {
        await db.update(resumeAssets).set({ isCurrent: false }).where(eq(resumeAssets.isCurrent, true));
        const [resume] = await db
          .insert(resumeAssets)
          .values({
            storageKey: stored.key,
            filename: stored.filename,
            mimeType: stored.mimeType,
            bytes: stored.bytes,
            isCurrent: true,
          })
          .returning();

        return apiOk({
          uploaded,
          resume: {
            id: resume.id,
            filename: resume.filename,
            url: "/api/resume",
          },
        });
      } catch (err) {
        console.warn(
          "[media] resume record failed, upload kept locally:",
          err instanceof Error ? err.message : err,
        );
        return apiOk({
          uploaded: {
            ...uploaded,
            warning: uploaded.warning ?? "Resume saved locally; database record failed.",
          },
          resume: null,
        });
      }
    }

    return apiOk({ uploaded });
  } catch (err) {
    return handleRouteError(err);
  }
}
