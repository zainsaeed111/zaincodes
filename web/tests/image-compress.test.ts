import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { compressUploadedImage } from "@/lib/images/compress";

async function noisyPng(width: number, height: number) {
  // Random noise = worst case for PNG, like a real photo's detail.
  const { randomBytes } = await import("node:crypto");
  const raw = randomBytes(width * height * 3);
  return sharp(raw, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

describe("admin upload image compression", () => {
  it("resizes a large blog cover to 1600px WebP and shrinks it", async () => {
    const png = await noisyPng(2400, 1350);
    const out = await compressUploadedImage("blog", "cover.png", png, "image/png");
    expect(out.optimized).toBe(true);
    expect(out.mimeType).toBe("image/webp");
    expect(out.filename).toBe("cover.webp");
    expect(out.width).toBe(1600);
    expect(out.height).toBe(900);
    expect(out.data.byteLength).toBeLessThan(png.byteLength);
    const meta = await sharp(out.data).metadata();
    expect(meta.format).toBe("webp");
  });

  it("caps brand images at 1024px", async () => {
    const png = await noisyPng(1600, 1600);
    const out = await compressUploadedImage("brand", "logo.png", png, "image/png");
    expect(out.width).toBe(1024);
  });

  it("leaves SVG and GIF untouched", async () => {
    const svg = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>");
    const outSvg = await compressUploadedImage("brand", "logo.svg", svg, "image/svg+xml");
    expect(outSvg.optimized).toBe(false);
    expect(outSvg.data).toBe(svg);
    const gif = Buffer.from("GIF89a");
    const outGif = await compressUploadedImage("blog", "anim.gif", gif, "image/gif");
    expect(outGif.optimized).toBe(false);
    expect(outGif.data).toBe(gif);
  });

  it("falls back to the original on corrupt image data", async () => {
    const bad = Buffer.from("not an image at all");
    const out = await compressUploadedImage("blog", "x.png", bad, "image/png");
    expect(out.optimized).toBe(false);
    expect(out.data).toBe(bad);
    expect(out.filename).toBe("x.png");
  });
});
