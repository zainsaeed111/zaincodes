import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import robots from "@/app/robots";
import { POST as contactPost } from "@/app/api/contact/route";
import { SERVICE_ORDER, SERVICE_PAGES } from "@/lib/services-content";
import { orderGallery, projectEditorial, selectFeaturedWork } from "@/lib/project-editorial";
import { SITE_URL } from "@/lib/site";

describe("SEO & specification compliance", () => {
  it("configures robots.txt for both * and OAI-SearchBot with private disallows", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules.some((r) => r.userAgent === "*" && r.allow === "/")).toBe(true);
    expect(rules.some((r) => r.userAgent === "OAI-SearchBot" && r.allow === "/")).toBe(true);
    for (const rule of rules) {
      expect(rule.disallow).toEqual(["/admin", "/api/admin", "/blog/preview", "/api/auth"]);
    }
    expect(config.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("exposes exactly the five substantive service pages", () => {
    expect(SERVICE_ORDER).toEqual([
      "android-app-development",
      "flutter-app-development",
      "react-native-development",
      "web-app-development",
      "app-maintenance",
    ]);
    expect(SERVICE_PAGES).toHaveLength(5);
    for (const service of SERVICE_PAGES) {
      expect(service.metaTitle).toBeTruthy();
      expect(service.scope.length).toBeGreaterThanOrEqual(3);
      expect(service.faqs.length).toBeGreaterThanOrEqual(2);
      expect(service.relatedSlugs.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("preserves all nine spec projects plus Beep and orders featured work with Beep, Campus Insight, FoxtInn first", () => {
    const slugs = [
      "flutter-web-ecommerce",
      "baby-sos-childcare",
      "jkl-therapy-medical",
      "foxtinn-hotel-operations",
      "forsa-multivendor-ecommerce",
      "beep",
      "foxtserve",
      "parrotpal-ai-calorie-tracker",
      "rabbet-paylink-fintech",
      "campus-insight-ii-skans",
    ];
    const ordered = orderGallery(slugs.map((slug) => ({ slug })));
    expect(ordered).toHaveLength(10);
    expect(ordered.map((p) => p.slug)).toEqual([
      "beep",
      "campus-insight-ii-skans",
      "foxtinn-hotel-operations",
      "foxtserve",
      "baby-sos-childcare",
      "rabbet-paylink-fintech",
      "parrotpal-ai-calorie-tracker",
      "forsa-multivendor-ecommerce",
      "jkl-therapy-medical",
      "flutter-web-ecommerce",
    ]);

    const featured = selectFeaturedWork(
      slugs.map((slug) => ({
        slug,
        workContext: "organization",
        isFeatured: [
          "beep",
          "campus-insight-ii-skans",
          "foxtinn-hotel-operations",
          "foxtserve",
          "baby-sos-childcare",
        ].includes(slug)
          ? 1
          : 0,
      })),
    );
    expect(featured[0]?.projects.map((p) => p.slug)).toEqual([
      "beep",
      "campus-insight-ii-skans",
      "foxtinn-hotel-operations",
      "foxtserve",
      "baby-sos-childcare",
    ]);

    for (const slug of slugs) {
      expect(projectEditorial(slug)?.role).toBe("My contributions");
    }
  });

  it("handles contact form validation, malformed JSON, and honeypot safely", async () => {
    const badJsonReq = new NextRequest("https://www.zaincodes.tech/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.10" },
      body: "{not-json",
    });
    expect((await contactPost(badJsonReq)).status).toBe(400);

    const invalidReq = new NextRequest("https://www.zaincodes.tech/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.11" },
      body: JSON.stringify({ name: "A", email: "bad", message: "short" }),
    });
    expect((await contactPost(invalidReq)).status).toBe(422);

    const honeypotReq = new NextRequest("https://www.zaincodes.tech/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.12" },
      body: JSON.stringify({
        name: "Bot",
        email: "bot@example.com",
        platform: "android",
        existingStack: "Kotlin",
        budget: "$2,000 - $5,000",
        message: "Honeypot check message with enough length",
        website: "https://spam.example",
      }),
    });
    const hpRes = await contactPost(honeypotReq);
    expect(hpRes.status).toBe(200);
    expect(await hpRes.json()).toEqual({ ok: true, received: true });
  });
});
