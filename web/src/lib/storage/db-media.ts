import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { ensureMediaDataColumn, ensureSchema, getDb } from "@/db/client";
import { decodeBytea, mediaAssets } from "@/db/schema";

/**
 * Durable media fallback.
 *
 * Production storage is `local`, and Hostinger redeploys replace the app
 * directory — wiping `<app>/.data/uploads` and breaking every uploaded
 * blog cover / project image (observed 2026-12-17). To make uploads
 * survive redeploys for free, compressed image/PDF bytes are also stored
 * in `media_assets.data` (bytea) and served from the DB when the local
 * file is gone. Responses carry immutable cache headers, so browsers and
 * the Hostinger CDN cache each file for a year and Neon compute is woken
 * only on a cold cache miss.
 *
 * Videos are excluded (too large for the Neon free storage/egress quota);
 * they need S3/R2 or STORAGE_LOCAL_DIR pointing outside the deploy dir.
 */
export const DB_MEDIA_MAX_BYTES = 8 * 1024 * 1024;

export function shouldStoreMediaInDb(driver: string, mimeType: string, bytes: number): boolean {
  if (driver === "s3" || driver === "r2") return false;
  if (mimeType.startsWith("video/")) return false;
  return bytes > 0 && bytes <= DB_MEDIA_MAX_BYTES;
}

export async function readMediaFromDb(
  key: string,
): Promise<{ data: Buffer; mimeType: string; filename: string } | null> {
  try {
    await ensureSchema();
    // Heal a pre-PR#7 production DB (column missing) instead of 500ing;
    // any failure still lands in the catch -> placeholder 404.
    await ensureMediaDataColumn();
    const db = getDb();
    const [row] = await db
      .select({
        data: mediaAssets.data,
        mimeType: mediaAssets.mimeType,
        filename: mediaAssets.filename,
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.storageKey, key))
      .limit(1);
    if (!row?.data) return null;
    const data = decodeBytea(row.data as Buffer);
    if (data.byteLength === 0) return null;
    return { data, mimeType: row.mimeType, filename: row.filename };
  } catch {
    // DB unavailable / column not migrated yet: caller serves placeholder.
    return null;
  }
}

export type DurableStoreResult = {
  /** True when the bytea copy is in the DB (survives redeploys). */
  durable: boolean;
  /** True when at least the media_assets metadata row was stored. */
  metadataStored: boolean;
  warning?: string;
};

/**
 * Store an upload's media_assets row without ever failing the upload:
 * 1) self-heal the `data` column, then insert WITH the durable bytes;
 * 2) if that fails for any reason (missing column, bytea encoding, Neon
 *    suspended), log and retry metadata-only (no `data` reference, so it
 *    works even on a pre-migration schema);
 * 3) if even that fails, report it — the local file is already stored
 *    and its URL still works until the next redeploy.
 */
export async function storeMediaAssetDurably(opts: {
  wantData: boolean;
  ensureColumn?: () => Promise<void>;
  insertWithData: () => Promise<void>;
  insertWithoutData: () => Promise<void>;
}): Promise<DurableStoreResult> {
  const ensureColumn = opts.ensureColumn ?? ensureMediaDataColumn;
  if (opts.wantData) {
    try {
      await ensureColumn();
      await opts.insertWithData();
      return { durable: true, metadataStored: true };
    } catch (err) {
      console.warn(
        "[media] durable DB copy failed, falling back to metadata-only:",
        err instanceof Error ? err.message : err,
      );
    }
  }
  try {
    await opts.insertWithoutData();
    return {
      durable: false,
      metadataStored: true,
      warning: opts.wantData
        ? "Upload saved locally; durable DB copy failed and will not survive a redeploy."
        : undefined,
    };
  } catch (err) {
    console.warn(
      "[media] media_assets metadata insert failed:",
      err instanceof Error ? err.message : err,
    );
    return {
      durable: false,
      metadataStored: false,
      warning: "Upload saved locally; database record could not be stored.",
    };
  }
}

/** Immutable cache headers: media keys are content-unique (UUID-prefixed). */
export function mediaCacheHeaders(data: Buffer, mimeType: string): Record<string, string> {
  const etag = `"${createHash("sha256").update(data).digest("hex").slice(0, 32)}"`;
  return {
    "Content-Type": mimeType,
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: etag,
    "X-Content-Type-Options": "nosniff",
  };
}

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><rect width="1200" height="675" fill="#1f2937"/><text x="50%" y="50%" fill="#9ca3af" font-family="sans-serif" font-size="36" text-anchor="middle">Image unavailable</text></svg>`;

/**
 * Graceful missing-media response: a placeholder image with a 404 status
 * and short cache, so a lost file never renders as a broken INTERNAL
 * error and a later re-upload is picked up within a minute.
 */
export function missingMediaResponse(key: string): Response {
  const isImage = /\.(png|jpe?g|webp|gif|svg)$/i.test(key);
  if (!isImage) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "File not found.", details: null } },
      { status: 404, headers: { "Cache-Control": "public, max-age=60" } },
    );
  }
  return new Response(PLACEHOLDER_SVG, {
    status: 404,
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
