/**
 * Server-side image optimization for admin uploads (free, in-process).
 *
 * Every raster image uploaded through the admin panel (blog covers,
 * project screenshots, brand/profile images) is resized to a sensible
 * cap and re-encoded as WebP with metadata stripped, so the live site
 * stays light without any paid image CDN.
 *
 * Safety rules:
 * - SVG (vector) and GIF (possibly animated) are stored untouched.
 * - PDFs/videos/non-images are stored untouched.
 * - If compression fails for any reason, the original file is stored.
 * - If the WebP result is not smaller and no resize was needed, the
 *   original file is stored (never make an upload heavier).
 */
export type ImageKind = "blog" | "projects" | "brand" | "resumes";

export interface CompressedImage {
  data: Buffer;
  filename: string;
  mimeType: string;
  optimized: boolean;
  originalBytes: number;
  width?: number;
  height?: number;
}

const CAPS: Record<string, { maxWidth: number; quality: number }> = {
  // Blog covers render at most ~1200px wide; 1600 keeps retina crisp.
  blog: { maxWidth: 1600, quality: 80 },
  // Project screenshots/galleries can be viewed larger.
  projects: { maxWidth: 1920, quality: 82 },
  // Brand/profile images are small UI surfaces.
  brand: { maxWidth: 1024, quality: 85 },
};

const COMPRESSIBLE = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function compressUploadedImage(
  kind: ImageKind,
  filename: string,
  data: Buffer,
  mimeType: string,
): Promise<CompressedImage> {
  const original: CompressedImage = {
    data,
    filename,
    mimeType,
    optimized: false,
    originalBytes: data.byteLength,
  };
  const cap = CAPS[kind];
  if (!cap || !COMPRESSIBLE.has(mimeType)) return original;

  try {
    const sharp = (await import("sharp")).default;
    const image = sharp(data, { failOn: "error" }).rotate(); // honour EXIF orientation, then strip metadata
    const meta = await image.metadata();
    if (!meta.width || !meta.height) return original;
    // Animated WebP: keep untouched so animation is not lost.
    if ((meta.pages ?? 1) > 1) return original;

    const needsResize = meta.width > cap.maxWidth;
    const pipeline = needsResize
      ? image.resize({ width: cap.maxWidth, withoutEnlargement: true })
      : image;
    const out = await pipeline
      .webp({ quality: cap.quality, effort: 5, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });

    if (!needsResize && out.data.byteLength >= data.byteLength) return original;

    const base = filename.replace(/\.[^.]+$/, "") || "image";
    return {
      data: out.data,
      filename: `${base}.webp`,
      mimeType: "image/webp",
      optimized: true,
      originalBytes: data.byteLength,
      width: out.info.width,
      height: out.info.height,
    };
  } catch {
    return original;
  }
}
