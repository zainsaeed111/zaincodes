import { describe, expect, it } from "vitest";
import { normalizeShowcaseMode, resolveShowcaseSlides } from "@/lib/showcase";
import { selectFeaturedWork } from "@/lib/project-editorial";
import { resolveHomeProjectShowcase } from "@/lib/project-media";

describe("homepage project media", () => {
  const foxtInn = { slug: "foxtinn-hotel-operations", title: "FoxtInn" };

  it("uses the four bundled FoxtInn covers before CMS media is configured", () => {
    const { media, canSlide } = resolveHomeProjectShowcase(foxtInn);
    expect(canSlide).toBe(true);
    expect(resolveShowcaseSlides(media).map((url) => url.split("/").at(-1))).toEqual([
      "cover-web-mobile.webp", "cover-mobile-first.webp", "cover-mobile-3screens.webp", "cover-web-first.webp",
    ]);
  });

  it("honors a saved CMS selection and autoplay preference over the bundled covers", () => {
    const cms = {
      ...foxtInn, showcaseMode: "slideshow", showcaseAutoplay: 0, slideshowIntervalMs: 3000,
      screenshots: [{ url: "/a.webp" }, { url: "/b.webp" }, { url: "/c.webp" }],
      showcaseImageOrder: ["/b.webp", "/a.webp"],
    };
    const { media, canSlide } = resolveHomeProjectShowcase(cms);
    expect(canSlide).toBe(true);
    expect(media).toBe(cms);
    expect(resolveShowcaseSlides(media)).toEqual(["/b.webp", "/a.webp"]);
    expect(resolveHomeProjectShowcase({ ...cms, showcaseMode: "static" }).canSlide).toBe(false);
  });
});

describe("selectFeaturedWork", () => {
  it("orders Beep, Campus Insight, and FoxtInn in featured Kodex work alongside personal and freelance groups", () => {
    const groups = selectFeaturedWork([
      { slug: "baby-sos-childcare", workContext: "organization", isFeatured: 1 },
      { slug: "independent-app", workContext: "personal", isFeatured: 1 },
      { slug: "direct-engagement", workContext: "freelance", isFeatured: 1 },
      { slug: "campus-insight-ii-skans", workContext: "organization", isFeatured: 1 },
      { slug: "foxtinn-hotel-operations", workContext: "organization", isFeatured: 1 },
      { slug: "beep", workContext: "organization", isFeatured: 1 },
      { slug: "not-featured", workContext: "personal", isFeatured: 0 },
    ]);
    expect(groups.map(({ id, projects }) => [id, projects.map(({ slug }) => slug)])).toEqual([
      ["kodex", ["beep", "campus-insight-ii-skans", "foxtinn-hotel-operations", "baby-sos-childcare"]],
      ["personal", ["independent-app"]],
      ["freelance", ["direct-engagement"]],
    ]);
  });
});

describe("resolveShowcaseSlides", () => {
  const shots = [{ url: "/a.png" }, { url: "/b.png" }, { url: "/c.png" }];

  it("static mode returns only the banner", () => {
    expect(
      resolveShowcaseSlides({
        title: "Demo",
        coverUrl: "/banner.png",
        showcaseMode: "static",
        screenshots: shots,
      }),
    ).toEqual(["/banner.png"]);
  });

  it("slideshow puts banner first then remaining shots", () => {
    expect(
      resolveShowcaseSlides({
        title: "Demo",
        coverUrl: "/banner.png",
        showcaseMode: "slideshow",
        screenshots: shots,
      }),
    ).toEqual(["/banner.png", "/a.png", "/b.png", "/c.png"]);
  });

  it("custom uses explicit order and never invents extras", () => {
    expect(
      resolveShowcaseSlides({
        title: "Demo",
        coverUrl: "/banner.png",
        showcaseMode: "custom",
        showcaseImageOrder: ["/c.png", "/banner.png"],
        screenshots: shots,
      }),
    ).toEqual(["/c.png", "/banner.png"]);
  });

  it("video mode prefers poster then cover", () => {
    expect(
      resolveShowcaseSlides({
        title: "Demo",
        coverUrl: "/banner.png",
        videoPosterUrl: "/poster.png",
        showcaseMode: "video",
        screenshots: shots,
      }),
    ).toEqual(["/poster.png"]);
  });

  it("normalizes unknown modes to static", () => {
    expect(normalizeShowcaseMode("phone")).toBe("static");
    expect(normalizeShowcaseMode("slideshow")).toBe("slideshow");
  });
});
