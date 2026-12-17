import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";

export type ProjectOrganization = { name: string; url?: string | null };

function safeOrgUrl(raw?: string | null) {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function ProjectOrganizations({
  organizations,
  fallbackName,
  className = "project-org-credit",
}: {
  organizations?: ProjectOrganization[] | null;
  fallbackName?: string | null;
  className?: string;
}) {
  const list =
    organizations && organizations.length > 0
      ? organizations.filter((o) => o?.name?.trim())
      : fallbackName
        ? [{ name: fallbackName, url: fallbackName === "Kodex Technologies" ? "https://kodextech.com" : null }]
        : [];

  if (!list.length) return null;

  return (
    <p className={className}>
      <span>For </span>
      {list.map((org, idx) => {
        const href = safeOrgUrl(org.url);
        return (
          <Fragment key={`${org.name}-${idx}`}>
            {idx > 0 ? <span aria-hidden> · </span> : null}
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {org.name}
                <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden />
              </a>
            ) : (
              <span>{org.name}</span>
            )}
          </Fragment>
        );
      })}
    </p>
  );
}
