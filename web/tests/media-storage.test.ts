import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createLocalStorageAdapter, isValidStorageKey } from "@/lib/storage/local";
import {
  mediaCacheHeaders,
  missingMediaResponse,
  shouldStoreMediaInDb,
} from "@/lib/storage/db-media";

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

  it("missing non-image returns clean 404 JSON, not INTERNAL", async () => {
    const res = missingMediaResponse("resumes/gone.pdf");
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
