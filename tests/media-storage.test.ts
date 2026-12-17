import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createLocalStorageAdapter, isValidStorageKey } from "@/lib/storage/local";
import {
  mediaCacheHeaders,
  missingMediaResponse,
  shouldStoreMediaInDb,
  storeMediaAssetDurably,
} from "@/lib/storage/db-media";
import { decodeBytea, encodeBytea, mediaAssets } from "@/db/schema";

const originalDir = process.env.STORAGE_LOCAL_DIR;

afterEach(() => {
  if (originalDir === undefined) delete process.env.STORAGE_LOCAL_DIR;
  else process.env.STORAGE_LOCAL_DIR = originalDir;
});

describe("durable media storage", () => {
  it("round-trips uploads through STORAGE_LOCAL_DIR outside the app dir", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "zaincodes-uploads-"));
    process.env.STORAGE_LOCAL_DIR = dir;
    const storage = createLocalStorageAdapter();
    const data = Buffer.from("fake-webp-bytes");
    const stored = await storage.put("blog", "cover.webp", data, "image/webp");
    expect(stored.key).toMatch(/^blog\/.+-cover\.webp$/);
    expect(stored.absolutePath.startsWith(dir)).toBe(true);
    const read = await storage.read(stored.key);
    expect(read?.data.equals(data)).toBe(true);
    expect(read?.mimeType).toBe("image/webp");
    await fs.rm(dir, { recursive: true, force: true });
  });

  it("returns null (not throw) for a missing file after redeploy wipe", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "zaincodes-uploads-"));
    process.env.STORAGE_LOCAL_DIR = dir;
    const storage = createLocalStorageAdapter();
    await expect(storage.read("blog/gone-cover.webp")).resolves.toBeNull();
    await fs.rm(dir, { recursive: true, force: true });
  });

  it("rejects bare-UUID and traversal keys without throwing in validation", () => {
    expect(isValidStorageKey("3a4ae48a-3e5a-4ab5-8fb5-b5a5e3b3fd31")).toBe(false);
    expect(isValidStorageKey("../etc/passwd")).toBe(false);
    expect(isValidStorageKey("blog/28d719e6-cover.webp")).toBe(true);
  });

  it("stores compressed images/PDFs in DB only for local driver, never video", () => {
    expect(shouldStoreMediaInDb("local", "image/webp", 200_000)).toBe(true);
    expect(shouldStoreMediaInDb("local", "application/pdf", 500_000)).toBe(true);
    expect(shouldStoreMediaInDb("local", "video/mp4", 200_000)).toBe(false);
    expect(shouldStoreMediaInDb("r2", "image/webp", 200_000)).toBe(false);
    expect(shouldStoreMediaInDb("s3", "image/webp", 200_000)).toBe(false);
    expect(shouldStoreMediaInDb("local", "image/webp", 9 * 1024 * 1024)).toBe(false);
  });

  it("serves immutable cache headers with a stable ETag", () => {
    const data = Buffer.from("cover-bytes");
    const headers = mediaCacheHeaders(data, "image/webp");
    expect(headers["Cache-Control"]).toContain("immutable");
    expect(headers["Cache-Control"]).toContain("max-age=31536000");
    expect(headers.ETag).toBe(mediaCacheHeaders(data, "image/webp").ETag);
  });

  it("missing image returns 404 placeholder SVG with short cache", async () => {
    const res = missingMediaResponse("blog/gone-cover.webp");
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("image/svg+xml");
    expect(res.headers.get("cache-control")).toContain("max-age=60");
    expect(await res.text()).toContain("Image unavailable");
  });

  it("bytea encoding round-trips for Neon HTTP hex and PGlite Uint8Array", () => {
    const data = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x00, 0xff, 0x10]);
    const encoded = encodeBytea(data);
    // Neon HTTP params are JSON: must be a plain hex-format string,
    // never a raw Buffer (serializes to {"type":"Buffer",...}).
    expect(encoded).toBe("\\x5249464600ff10");
    expect(JSON.parse(JSON.stringify({ data: encoded })).data).toBe(encoded);
    expect(decodeBytea(encoded).equals(data)).toBe(true); // Neon read
    expect(decodeBytea(new Uint8Array(data)).equals(data)).toBe(true); // PGlite read
    expect(decodeBytea(data).equals(data)).toBe(true);
  });

  it("durable store self-heals then inserts with data", async () => {
    const calls: string[] = [];
    const result = await storeMediaAssetDurably({
      wantData: true,
      ensureColumn: async () => void calls.push("ensure"),
      insertWithData: async () => void calls.push("withData"),
      insertWithoutData: async () => void calls.push("withoutData"),
    });
    expect(calls).toEqual(["ensure", "withData"]);
    expect(result).toEqual({ durable: true, metadataStored: true });
  });

  it("missing-column failure falls back to metadata-only, upload still succeeds", async () => {
    const result = await storeMediaAssetDurably({
      wantData: true,
      ensureColumn: async () => {
        throw new Error('column "data" of relation "media_assets" does not exist');
      },
      insertWithData: async () => {
        throw new Error("should not be called");
      },
      insertWithoutData: async () => undefined,
    });
    expect(result.durable).toBe(false);
    expect(result.metadataStored).toBe(true);
    expect(result.warning).toContain("durable DB copy failed");
  });

  it("total DB failure still resolves (local upload kept) with warning", async () => {
    const result = await storeMediaAssetDurably({
      wantData: true,
      ensureColumn: async () => undefined,
      insertWithData: async () => {
        throw new Error("Neon compute suspended");
      },
      insertWithoutData: async () => {
        throw new Error("Neon compute suspended");
      },
    });
    expect(result).toMatchObject({ durable: false, metadataStored: false });
    expect(result.warning).toBeTruthy();
  });

  it("PGlite: pre-migration table heals via ALTER and bytea round-trips", async () => {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const client = new PGlite();
    try {
      // Production shape before PR #7: no data column.
      await client.exec(
        `CREATE TABLE media_assets (
          id SERIAL PRIMARY KEY, storage_key TEXT NOT NULL UNIQUE,
          filename TEXT NOT NULL, mime_type TEXT NOT NULL,
          bytes INTEGER NOT NULL DEFAULT 0, kind TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      );
      const db = drizzle(client, { schema: { mediaAssets } });
      const base = {
        filename: "cover.webp",
        mimeType: "image/webp",
        bytes: 7,
        kind: "blog",
      };
      // Metadata-only raw insert works on the old schema (fallback path);
      // a Drizzle insert would still reference the missing data column.
      await client.query(
        `INSERT INTO media_assets (storage_key, filename, mime_type, bytes, kind)
         VALUES ($1, $2, $3, $4, $5)`,
        ["blog/old.webp", base.filename, base.mimeType, base.bytes, base.kind],
      );
      // Self-heal, then durable insert + read back identical bytes.
      await client.exec("ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS data BYTEA");
      const data = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x00, 0xff, 0x10]);
      // Same raw decode(hex) write the uploads route uses (Neon-safe).
      await client.query(
        `INSERT INTO media_assets (storage_key, filename, mime_type, bytes, kind, data)
         VALUES ($1, $2, $3, $4, $5, decode($6, 'hex'))`,
        ["blog/new.webp", base.filename, base.mimeType, base.bytes, base.kind, data.toString("hex")],
      );
      const rows = await db.select().from(mediaAssets);
      const row = rows.find((r) => r.storageKey === "blog/new.webp");
      expect(row?.data && decodeBytea(row.data).equals(data)).toBe(true);
    } finally {
      await client.close();
    }
  });

  it("missing non-image returns clean 404 JSON, not INTERNAL", async () => {
    const res = missingMediaResponse("resumes/gone.pdf");
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
