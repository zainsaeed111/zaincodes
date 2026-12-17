"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

export function ProjectExternalLink({
  href,
  slug,
  linkType,
  className,
  children,
}: {
  href: string;
  slug: string;
  linkType: "live" | "play_store" | "app_store" | "github" | "video";
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackEvent("project_link_click", { project_slug: slug, link_type: linkType })}
    >
      {children}
    </a>
  );
}
