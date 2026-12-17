import { Boxes, Clock, Cpu, Database, Layers, Monitor, Network, PlayCircle, Sparkles, Workflow } from "lucide-react";
import {
  siPostgresql,
  siPrisma,
  siDrizzle,
  siCloudflare,
  siStripe,
  siRedis,
  siZoom,
  siSentry,
  siSocketdotio,
  siGoogleplay,
  siGithubactions,
  siSqlite,
  siAndroid,
  siAndroidstudio,
  siCss,
  siCursor,
  siDart,
  siExpress,
  siFirebase,
  siFlutter,
  siGit,
  siGithub,
  siGradle,
  siHtml5,
  siJavascript,
  siKotlin,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siReact,
  siSpringboot,
  siTypescript,
  siWordpress,
} from "simple-icons";

type SimpleIcon = { title: string; hex: string; path: string };

const ICON_MAP: Record<string, SimpleIcon> = {
  "postgres": siPostgresql,
  "prisma": siPrisma,
  "drizzle": siDrizzle,
  "cloudflare": siCloudflare,
  "stripe": siStripe,
  twilio: {
    title: "Twilio",
    hex: "",
    path: "M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm0 2.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4zm-3 4a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zm6 0a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zm-6 6a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zm6 0a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z",
  },
  "redis": siRedis,
  "zoom": siZoom,
  "sentry": siSentry,
  "socket.io": siSocketdotio,
  "riverpod": siFlutter,
  "hilt": siAndroid,
  "play store": siGoogleplay,
  "ci/cd": siGithubactions,
  "sqlite": siSqlite,

  kotlin: siKotlin,
  flutter: siFlutter,
  dart: siDart,
  java: siOpenjdk,
  android: siAndroid,
  springboot: siSpringboot,
  firebase: siFirebase,
  nodejs: siNodedotjs,
  express: siExpress,
  react: siReact,
  nextjs: siNextdotjs,
  wordpress: siWordpress,
  html5: siHtml5,
  css3: siCss,
  javascript: siJavascript,
  typescript: siTypescript,
  vscode: siCursor,
  cursor: siCursor,
  git: siGit,
  github: siGithub,
  gradle: siGradle,
  androidstudio: siAndroidstudio,
};

function normalizeKey(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9+.#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function resolveTechIcon(name: string): SimpleIcon | null {
  const n = normalizeKey(name);
  const checks = [
    n.includes("postgres") && "postgres",
    n.includes("prisma") && "prisma",
    n.includes("drizzle") && "drizzle",
    n.includes("cloudflare") && "cloudflare",
    n.includes("stripe") && "stripe",
    n.includes("twilio") && "twilio",
    n.includes("redis") && "redis",
    n.includes("zoom") && "zoom",
    n.includes("sentry") && "sentry",
    n.includes("socket.io") && "socket.io",
    n.includes("play store") && "play store",
    n.includes("ci cd") && "ci/cd",
    n.includes("sqlite") && "sqlite",

    n.includes("kotlin") && "kotlin",
    n.includes("flutter") && "flutter",
    n.includes("dart") && "dart",
    n.includes("android") && n.includes("java") && "java",
    n.includes("android studio") && "androidstudio",
    n.includes("android") && "android",
    n.includes("spring") && "springboot",
    n.includes("firebase") && "firebase",
    n.includes("express") && "express",
    n.includes("node") && "nodejs",
    n.includes("next") && "nextjs",
    n.includes("react") && "react",
    n.includes("wordpress") && "wordpress",
    n.includes("html") && "html5",
    n.includes("css") && "css3",
    (n.includes("javascript") || /\bjs\b/.test(n)) && "javascript",
    n.includes("typescript") && "typescript",
    (n.includes("vs code") || n.includes("vscode") || n.includes("cursor")) && "cursor",
    n.includes("github") && "github",
    n.includes("git") && "git",
    n.includes("gradle") && "gradle",
    n.includes("java") && "java",
  ].filter(Boolean) as string[];

  for (const key of checks) {
    const icon = ICON_MAP[key];
    if (icon) return icon;
  }
  return null;
}

const LUCIDE_MAP = {
  hilt: Cpu,
  retrofit: Network,
  dio: Network,
  room: Database,
  media3: PlayCircle,
  workmanager: Clock,
  riverpod: Layers,
  provider: Layers,
  desktop: Monitor,
  antigravity: Sparkles,
  agile: Workflow,
} as const;

const DARK_BRAND_HEX = new Set(["000000", "181717", "2D3748", "000100"]);

function brandColor(hex?: string) {
  if (!hex) return undefined;
  const clean = hex.replace(/^#/, "").toUpperCase();
  if (DARK_BRAND_HEX.has(clean)) return undefined;
  return `#${clean}`;
}

export function TechIcon({
  name,
  size = 22,
  colorful = true,
}: {
  name: string;
  size?: number;
  colorful?: boolean;
}) {
  const icon = resolveTechIcon(name);
  if (icon) {
    const color = colorful ? brandColor(icon.hex) : undefined;
    return (
      <svg
        className="tech-icon"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        style={color ? { color } : undefined}
        aria-hidden
      >
        <path d={icon.path} fill="currentColor" />
      </svg>
    );
  }
  const n = normalizeKey(name);
  const match = (Object.keys(LUCIDE_MAP) as Array<keyof typeof LUCIDE_MAP>).find((key) => n.includes(key));
  const LucideIcon = match ? LUCIDE_MAP[match] : Boxes;
  return (
    <LucideIcon
      size={size}
      strokeWidth={1.8}
      className="tech-icon tech-icon-accent"
      aria-hidden
    />
  );
}
