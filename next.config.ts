import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Keep Turbopack rooted on this app when the monorepo has a parent lockfile.
  turbopack: {
    root: path.join(__dirname),
  },
  // Local browser tooling may open 127.0.0.1 while Next serves localhost.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // Keep native/server-only packages out of the client bundle.
  serverExternalPackages: ["@electric-sql/pglite", "@neondatabase/serverless", "@aws-sdk/client-s3"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/services/android-development", destination: "/services/android-app-development", permanent: true },
      { source: "/services/flutter-development", destination: "/services/flutter-app-development", permanent: true },
      { source: "/services/web-development", destination: "/services/web-app-development", permanent: true },
      { source: "/services/mobile-app-development", destination: "/services/android-app-development", permanent: true },
      { source: "/services/full-stack-development", destination: "/services/web-app-development", permanent: true },
      { source: "/services/custom-software-development", destination: "/services/web-app-development", permanent: true },
      { source: "/services/desktop-application-development", destination: "/services", permanent: true },
      { source: "/projects/:slug", destination: "/portfolio/:slug", permanent: true },
      { source: "/portfolio", destination: "/projects", permanent: true },
      { source: "/pricing", destination: "/services", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
    ];
  },
};

async function loadConfig(): Promise<NextConfig> {
  // Only for Cloudflare Workers local preview — skip for normal next/Vercel (avoids Hyperdrive noise).
  if (
    process.env.NODE_ENV === "development" &&
    !process.env.VERCEL &&
    process.env.CF_DEV === "1"
  ) {
    const { initOpenNextCloudflareForDev } = await import("@opennextjs/cloudflare");
    initOpenNextCloudflareForDev();
  }
  return nextConfig;
}

export default loadConfig();
