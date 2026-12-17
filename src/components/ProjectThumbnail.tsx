import { Barcode, BookOpen, CreditCard, GraduationCap, HeartHandshake, KeyRound, MapPin, Phone, Plus, ShoppingBag, Store, Wrench } from "lucide-react";
import type { ReactNode } from "react";

const covers = {
  "baby-sos-childcare": { label: "On-demand childcare", detail: "SOS requests · Caregiver matching", motif: "care", icons: [HeartHandshake] },
  "foxtinn-hotel-operations": { label: "Hotel operations", detail: "Scheduling · Housekeeping · Guest requests", motif: "rooms", icons: [KeyRound] },
  foxtserve: { label: "Property services", detail: "Intake · Request · Confirmation", motif: "route", icons: [Phone, MapPin, Wrench] },
  "campus-insight-ii-skans": { label: "Native Android learning", detail: "Live classes · Offline lessons", motif: "pages", icons: [BookOpen] },
  "rabbet-paylink-fintech": { label: "Android payments", detail: "OTP sign-in · Transactions", motif: "ticket", icons: [CreditCard] },
  "parrotpal-ai-calorie-tracker": { label: "Calorie tracking", detail: "Barcode scanning · Meal logging", motif: "scan", icons: [Barcode] },
  "forsa-multivendor-ecommerce": { label: "Multivendor marketplace", detail: "Catalogue · Cart · Checkout", motif: "markets", icons: [Store] },
  "jkl-therapy-medical": { label: "Therapy app", detail: "Secure sign-in · Patient dashboard", motif: "cross", icons: [Plus] },
  "flutter-web-ecommerce": { label: "Flutter storefront", detail: "Desktop · Tablet · Mobile", motif: "screens", icons: [ShoppingBag] },
  "star-student": { label: "E-learning", detail: "Course modules · Progress · Offline lessons", motif: "progress", icons: [GraduationCap] },
} as const;

export function ProjectThumbnail({ slug, title, fallback }: { slug: string; title: string; fallback: ReactNode }) {
  if (!Object.hasOwn(covers, slug)) return fallback;
  const { label, detail, motif, icons } = covers[slug as keyof typeof covers];

  return (
    <div className={`project-thumbnail thumbnail-${motif}`} role="img" aria-label={`${title} editorial cover. ${label}. ${detail}.`}>
      <div className="thumbnail-copy">
        <span>{label}</span>
        <strong>{title}</strong>
        <span className="thumbnail-detail">{detail}</span>
      </div>
      <div className="thumbnail-motif" aria-hidden="true">
        {icons.map((Icon, index) => (
          <span key={index}><Icon strokeWidth={1.4} /></span>
        ))}
      </div>
    </div>
  );
}
