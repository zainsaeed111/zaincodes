export function ProjectPlaceholder({
  title,
  device,
  slot,
  numeral,
  categoryLabel,
  technologies,
}: {
  title: string;
  device: "phone" | "browser";
  slot: number;
  numeral?: number;
  categoryLabel?: string | null;
  technologies?: string[] | null;
}) {
  const stack = (technologies || []).filter(Boolean).slice(0, 3);
  return (
    <div className="project-placeholder" role="img" aria-label={`${title} - screenshot placeholder ${slot}`}>
      <div className="placeholder-label">
        <span>{categoryLabel || "Project media"}</span>
        <span>{String(numeral ?? slot).padStart(2, "0")}</span>
      </div>
      <div className={`placeholder-device placeholder-device-${device}`}>
        <svg viewBox="0 0 240 100" aria-hidden="true">
          {device === "phone" ? (
            <>
              <rect x="69" y="2" width="102" height="96" rx="10" />
              <path d="M111 9h18m-17 82h16" />
            </>
          ) : (
            <>
              <rect x="4" y="6" width="232" height="88" rx="6" />
              <path d="M4 23h232M15 15h3m6 0h3m6 0h3" />
            </>
          )}
        </svg>
        <strong>{title}</strong>
        {stack.length ? (
          <div className="placeholder-tags" aria-hidden="true">
            {stack.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        ) : null}
      </div>
      <p className="placeholder-caption">Thumbnail {slot} - replace this file</p>
    </div>
  );
}
