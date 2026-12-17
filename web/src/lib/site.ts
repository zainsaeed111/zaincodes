export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.zaincodes.tech").replace(/\/+$/, "");
export const SITE_NAME = "ZainCodes";
export const OG_COVER = {
  url: "/brand/social-cover.png",
  width: 1200,
  height: 630,
  alt: "Zain Saeed — Software Engineer & Mobile Application Developer",
};

export function breadcrumb(parent: { name: string; path: string }, current: { name: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, parent, current].map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, SITE_URL).href,
    })),
  };
}
