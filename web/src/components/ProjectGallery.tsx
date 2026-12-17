"use client";

import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useRef, useState } from "react";
import { ProjectPlaceholder } from "@/components/ProjectPlaceholder";
import { projectSlotUrl } from "@/lib/project-editorial";

type Shot = { url: string; alt?: string | null };

export function ProjectGallery({
  images,
  title,
  slug,
  device,
  categoryLabel,
  technologies,
}: {
  images: Array<Shot | null>;
  title: string;
  slug: string;
  device: "phone" | "browser";
  categoryLabel?: string | null;
  technologies?: string[] | null;
}) {
  const slots = projectSlotUrl(slug, 1) ? Math.max(3, images.length) : images.length;
  const [selected, setSelected] = useState(0);
  const [broken, setBroken] = useState<Record<string, true>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const touch = useRef(0);
  if (!slots) return null;

  const active = Math.min(selected, slots - 1);
  const step = (delta: number) => setSelected((active + delta + slots) % slots);
  const renderShot = (index: number) => {
    const shot = images[index];
    const placeholder = projectSlotUrl(slug, index + 1);
    if (!shot || shot.url === placeholder || broken[shot.url]) {
      return (
        <ProjectPlaceholder
          title={title}
          device={device}
          slot={index + 1}
          categoryLabel={categoryLabel}
          technologies={technologies}
        />
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={shot.url} alt={shot.alt || `${title} - gallery view ${index + 1}`}
        loading="lazy" onError={() => setBroken((previous) => ({ ...previous, [shot.url]: true }))} />
    );
  };
  const handleArrows = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  };

  return (
    <div className="project-gallery" onKeyDown={handleArrows}>
      <button type="button" className="project-gallery-stage" ref={trigger}
        onClick={() => dialog.current?.showModal()}
        onTouchStart={(event) => { touch.current = event.changedTouches[0].clientX; }}
        onTouchEnd={(event) => {
          const distance = event.changedTouches[0].clientX - touch.current;
          if (Math.abs(distance) > 40) step(distance > 0 ? -1 : 1);
        }}
        aria-label={`Expand gallery image ${active + 1}`}>
        {renderShot(active)}
        <span className="gallery-expand"><Expand size={18} strokeWidth={1.8} aria-hidden /></span>
      </button>
      {slots > 1 ? (
        <div className="project-gallery-controls" role="group" aria-label="Gallery images">
          <button type="button" className="btn btn-icon" onClick={() => step(-1)} aria-label="Previous image"><ArrowLeft size={18} strokeWidth={1.8} aria-hidden /></button>
          <div className="project-gallery-thumbs">
            {Array.from({ length: slots }, (_, index) => (
              <button type="button" key={index} aria-label={`Gallery image ${index + 1}`} aria-pressed={index === active} onClick={() => setSelected(index)}>
                {renderShot(index)}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-icon" onClick={() => step(1)} aria-label="Next image"><ArrowRight size={18} strokeWidth={1.8} aria-hidden /></button>
        </div>
      ) : null}
      <dialog ref={dialog} className="project-gallery-dialog" aria-label={`${title} gallery`} onClose={() => trigger.current?.focus()}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <button type="button" className="btn btn-icon" onClick={() => dialog.current?.close()} aria-label="Close gallery"><X size={20} strokeWidth={1.8} aria-hidden /></button>
        <div className="project-gallery-stage">{renderShot(active)}</div>
        {slots > 1 ? <div className="project-gallery-dialog-nav">
          <button type="button" className="btn btn-icon" onClick={() => step(-1)} aria-label="Previous image"><ArrowLeft size={18} strokeWidth={1.8} aria-hidden /></button>
          <span className="mono-label" aria-live="polite">{active + 1} / {slots}</span>
          <button type="button" className="btn btn-icon" onClick={() => step(1)} aria-label="Next image"><ArrowRight size={18} strokeWidth={1.8} aria-hidden /></button>
        </div> : null}
      </dialog>
    </div>
  );
}
