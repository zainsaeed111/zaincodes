/**
 * Conversion content: real proof, starter offers and FAQ.
 *
 * Single source of truth so homepage, services and future admin editing
 * stay in sync. When the admin panel gains fields for this content, read
 * overrides from site settings here instead of editing components.
 * Rules: real checkable proof only, no invented testimonials or results,
 * Campus Insight is a client product (contribution only), and no service
 * pitch inside blog articles.
 */
export const EXPERIENCE_LABEL = "5+ years";

export const PROOF_ITEMS = [
  {
    metric: "10K+ downloads",
    title: "SKANS Campus Insight",
    what: "School education app for SKANS students — live classes, lessons and offline learning on Android.",
    note: "Client product. My role: Android app contribution, not my own product.",
    href: "https://play.google.com/store/apps/details?id=com.dev.skanscampus",
    linkLabel: "View on Google Play",
    external: true,
  },
  {
    metric: "Live product",
    title: "FoxtServe",
    what: "Property services platform for booking and managing home services, live on the web.",
    note: "Multi-role platform across mobile and web workflows.",
    href: "https://foxtserve.com",
    linkLabel: "Visit live product",
    external: true,
  },
  {
    metric: "Live product",
    title: "FoxtInn",
    what: "Hospitality SaaS for hotel teams — operations dashboard plus mobile app.",
    note: "Live SaaS used for day-to-day hotel operations.",
    href: "https://foxtinn.com",
    linkLabel: "Visit live product",
    external: true,
  },
  {
    metric: "1K+ downloads",
    title: "Raabett (PayLink)",
    what: "Fintech payments app on Android — OTP sign-in and money transactions.",
    note: "Production fintech app published on Google Play.",
    href: "https://play.google.com/store/apps/details?id=com.raabett.paylink_android",
    linkLabel: "View on Google Play",
    external: true,
  },
] as const;

export const STARTER_OFFERS = [
  {
    price: "$99",
    title: "App / Website Audit",
    summary:
      "A written review of your app or website: what is broken, what is slow, what to fix first, in priority order.",
    points: ["Written findings, not a sales call", "Fix list you can hand to any developer", "Fast, fixed-price start"],
  },
  {
    price: "$149",
    title: "Booking / Landing Page",
    summary:
      "One enquiry-focused page for hotels, clinics and service businesses, built to turn visitors into messages and bookings.",
    points: ["Mobile-first, fast loading", "Contact and booking enquiry flow", "A real deliverable you keep"],
  },
] as const;

export const OFFER_FAQS = [
  {
    q: "What do I get in the $99 audit, and how fast?",
    a: "You get written findings on your app or website — bugs, speed, UX and store-readiness issues — ranked by impact, with a clear fix list. It is a small fixed-price engagement, so delivery is fast and you can use the report with any developer, not only me.",
  },
  {
    q: "What is included in the $149 booking or landing page?",
    a: "One mobile-first page built around a single goal: enquiries. It includes your services, proof, pricing if you want it shown, and a contact or booking enquiry flow. Extra pages, payments or integrations are quoted separately before any work starts.",
  },
  {
    q: "How does remote work and timezone overlap work?",
    a: "I am based in Lahore, Pakistan and work remotely with international teams. We agree a daily overlap window for calls and updates, and progress is shared in writing so you always know what shipped.",
  },
  {
    q: "How does payment work?",
    a: "Starter offers are fixed-price, agreed in writing before work begins. Larger projects are quoted as fixed milestones after a short scoping call — no hourly surprises.",
  },
  {
    q: "What happens after the starter offer if I want a bigger project?",
    a: "If the audit or page goes well, the next step is a paid trial sprint: one defined feature or fix batch at a fixed quote. After that we can discuss a full build, maintenance or a monthly retainer.",
  },
  {
    q: "Do you offer maintenance and support?",
    a: "Yes. I maintain production Android, Flutter and web products, including crash fixes, store updates and small feature work, quoted as a fixed batch or monthly support.",
  },
] as const;
