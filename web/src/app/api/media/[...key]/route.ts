import { NextRequest } from "next/server";
import { apiError, handleRouteError } from "@/lib/http";
import { getStorage, isValidStorageKey } from "@/lib/storage";
import { mediaCacheHeaders, missingMediaResponse, readMediaFromDb } from "@/lib/storage/db-media";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ key: string[] }> },
) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limited = rateLimit(`media:${ip}`, 300, 60 * 1000);
    if (!limited.allowed) return apiError("RATE_LIMITED", "Too many media requests.");

    const { key: parts } = await context.params;
    const key = parts.join("/");

    // Malformed keys (e.g. a bare UUID) are a clean 404 placeholder,
    // never an INTERNAL error from the storage adapter's validation.
    if (!isValidStorageKey(key)) return missingMediaResponse(key);

    // 1) Storage driver (local disk / S3 / R2). Local files can vanish
    //    when Hostinger redeploys replace the app directory.
    let file: { data: Buffer; mimeType: string; filename: string } | null = null;
    try {
      file = await getStorage().read(key);
    } catch {
      file = null;
    }

    // 2) Durable DB copy (media_assets.data) written at upload time.
    if (!file) file = await readMediaFromDb(key);

    // 3) Graceful placeholder; a re-upload becomes visible within a minute.
    if (!file) return missingMediaResponse(key);

    const headers = mediaCacheHeaders(file.data, file.mimeType);
    if (req.headers.get("if-none-match") === headers.ETag) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(new Uint8Array(file.data), { status: 200, headers });
  } catch (err) {
    return handleRouteError(err);
  }
}
