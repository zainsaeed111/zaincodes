export type ServiceKey = "android" | "flutter" | "react-native" | "web" | "maintenance" | "hub";

export const SERVICE_CTAS: Record<
  ServiceKey,
  { proof: string; priceAnchor: string; whatsapp: string; emailSubject: string }
> = {
  android: {
    proof:
      "Production Android work behind real downloads — including my Android contribution to Campus Insight, a client LMS app with 10K+ downloads.",
    priceAnchor:
      "Not sure what your app needs? Start with a $99 app audit — diagnosis and a fix plan before you commit to a build.",
    whatsapp:
      "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%20need%20help%20with%20my%20Android%20app.%20Here%20is%20what%20I%20need%3A%20",
    emailSubject: "Android app project enquiry",
  },
  flutter: {
    proof:
      "5+ years shipping production mobile apps, including live products FoxtServe, FoxtInn and Raabett (1K+ downloads).",
    priceAnchor:
      "Start with a $99 app audit — I review your Flutter codebase and give you a clear fix/build plan.",
    whatsapp:
      "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%20need%20help%20with%20my%20Flutter%20app.%20Here%20is%20what%20I%20need%3A%20",
    emailSubject: "Flutter app project enquiry",
  },
  "react-native": {
    proof:
      "5+ years across mobile and full-stack — I fix crashes, finish half-built apps and ship features without a rewrite.",
    priceAnchor: "Start with a $99 app audit — diagnosis plus a prioritised fix plan.",
    whatsapp:
      "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%20need%20help%20with%20my%20React%20Native%20app.%20Here%20is%20what%20I%20need%3A%20",
    emailSubject: "React Native app project enquiry",
  },
  web: {
    proof: "Live web products including FoxtInn (hotel booking) and FoxtServe — built and maintained end to end.",
    priceAnchor:
      "Booking/landing page from $149, or a $99 website audit if you already have a site that isn't converting.",
    whatsapp:
      "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%20need%20a%20website/web%20app.%20Here%20is%20what%20I%20need%3A%20",
    emailSubject: "Website / web app project enquiry",
  },
  maintenance: {
    proof:
      "I maintain production apps with real users — including Android work on Campus Insight (client product, 10K+ downloads).",
    priceAnchor:
      "Start with a $99 rescue audit — what's broken, what it takes to fix, in writing, before you commit.",
    whatsapp:
      "https://wa.me/923049057852?text=Hi%20Zain%2C%20my%20app%20needs%20maintenance/rescue.%20The%20problem%20is%3A%20",
    emailSubject: "App maintenance / rescue enquiry",
  },
  hub: {
    proof: "5+ years, live products with 10K+ downloads — Android, Flutter, React Native and web.",
    priceAnchor: "Start small: $99 app/website audit or $149 booking/landing page.",
    whatsapp:
      "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%27d%20like%20to%20discuss%20a%20project.%20Here%20is%20what%20I%20need%3A%20",
    emailSubject: "Project enquiry",
  },
};

export const OFFER_WHATSAPP = {
  audit_99:
    "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%20want%20the%20%2499%20app/website%20audit.%20My%20app/website%20link%20is%3A%20",
  booking_149:
    "https://wa.me/923049057852?text=Hi%20Zain%2C%20I%20want%20the%20%24149%20booking/landing%20page.%20My%20business%20is%3A%20",
};

export const SERVICE_KEY_BY_SLUG: Record<string, ServiceKey> = {
  "android-app-development": "android",
  "flutter-app-development": "flutter",
  "react-native-development": "react-native",
  "web-app-development": "web",
  "app-maintenance": "maintenance",
};
