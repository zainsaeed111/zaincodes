import { ensureSchema, getDb } from "@/db/client";
import { siteSettings } from "@/db/schema";
import { CACHE_TAGS, cachedPublic } from "@/lib/cache";

export type MonetizationConfig = {
  enabled: boolean;
  adsenseClientId: string | null;
  publisherNumericId: string | null;
  affiliateDisclosure: string | null;
};

/**
 * Normalize an AdSense publisher ID into canonical `ca-pub-XXXXXXXXXXXXXXXX`
 * and bare `pub-XXXXXXXXXXXXXXXX` forms, or return null if invalid.
 */
export function parseAdsenseClientId(raw: string | null | undefined): {
  clientId: string;
  publisherId: string;
} | null {
  const cleaned = String(raw || "").trim();
  const match = cleaned.match(/^(?:ca-)?(pub-\d{10,20})$/i);
  if (!match) return null;
  const publisherId = match[1].toLowerCase();
  return {
    clientId: `ca-${publisherId}`,
    publisherId,
  };
}

export function formatAdsTxtLine(rawClientId: string | null | undefined): string | null {
  const parsed = parseAdsenseClientId(rawClientId);
  if (!parsed) return null;
  return `google.com, ${parsed.publisherId}, DIRECT, f08c47fec0942fa0\n`;
}

/**
 * Split sanitized article HTML into [before, after] around the 3rd H2 (or midpoint)
 * so an in-article ad slot can sit cleanly between top-level sections.
 */
export function splitArticleForMidSlot(html: string): [string, string | null] {
  const h2Matches = [...html.matchAll(/<h2\b/gi)];
  if (h2Matches.length >= 4) {
    const idx = h2Matches[2].index ?? -1;
    if (idx > 0) return [html.slice(0, idx), html.slice(idx)];
  }
  const pMatches = [...html.matchAll(/<\/p>/gi)];
  if (pMatches.length >= 6) {
    const mid = Math.floor(pMatches.length / 2);
    const match = pMatches[mid];
    if (match && typeof match.index === "number") {
      const splitAt = match.index + match[0].length;
      return [html.slice(0, splitAt), html.slice(splitAt)];
    }
  }
  return [html, null];
}

async function getMonetizationConfigUncached(): Promise<MonetizationConfig> {
  const envClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || null;
  try {
    await ensureSchema();
    const db = getDb();
    const [settings] = await db
      .select({
        enabled: siteSettings.blogMonetizationEnabled,
        adsenseClientId: siteSettings.adsenseClientId,
        affiliateDisclosure: siteSettings.affiliateDisclosure,
      })
      .from(siteSettings)
      .limit(1);

    const parsed = parseAdsenseClientId(settings?.adsenseClientId || envClient);
    return {
      enabled: Number(settings?.enabled || 0) === 1,
      adsenseClientId: parsed?.clientId || null,
      publisherNumericId: parsed?.publisherId || null,
      affiliateDisclosure: settings?.affiliateDisclosure?.trim() || null,
    };
  } catch {
    const parsed = parseAdsenseClientId(envClient);
    return {
      enabled: false,
      adsenseClientId: parsed?.clientId || null,
      publisherNumericId: parsed?.publisherId || null,
      affiliateDisclosure: null,
    };
  }
}

export const getMonetizationConfig = cachedPublic(getMonetizationConfigUncached, "monetization-config", [CACHE_TAGS.monetization, CACHE_TAGS.site]);
