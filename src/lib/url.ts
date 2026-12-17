export function isProjectLink(
  value?: string | null,
  field?: "githubLink",
): value is string {
  if (!value || !/^https?:\/\//i.test(value.trim())) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;

    const path = url.pathname.replace(/\/+$/, "").toLowerCase();
    if (url.hostname === "play.google.com" && path === "/store") return false;
    return !(field === "githubLink" && url.hostname === "github.com" && path === "/zainsaeed111");
  } catch {
    return false;
  }
}

/** The CMS has one store field for both Android and iOS listings. */
export function projectStoreLabel(url: string) {
  return new URL(url).hostname === "apps.apple.com" ? "App Store" : "Play Store";
}
