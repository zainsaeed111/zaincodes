export const SERVICE_ORDER = [
  "android-app-development",
  "flutter-app-development",
  "react-native-development",
  "web-app-development",
  "app-maintenance",
] as const;

export type ServicePage = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  relatedPosts: Array<{ title: string; href: string }>;
  summary: string;
  intent: string;
  scope: string[];
  body: string[];
  process: string[];
  relatedSlugs: string[];
  faqs: Array<{ q: string; a: string }>;
};

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: "android-app-development",
    title: "Native Android Development",
    metaTitle: "Hire a Remote Android Developer (Kotlin/Java) | Zain Saeed",
    metaDescription:
      "Remote Android developer, 5+ years in Kotlin/Java. Contributed to Campus Insight (10K+ downloads, client product). Fixes, features or a $99 app audit to start.",
    keywords: ["hire android developer", "remote kotlin developer", "freelance android developer"],
    relatedPosts: [{"title": "Fix Google Play 16 KB page size warning in Flutter", "href": "/blog/flutter-16-kb-page-size-google-play-fix-2027"}],
    summary:
      "Build and improve Android apps using Kotlin and Java, with API integration, maintainable architecture and offline functionality. I can help extend an existing app or implement a defined feature.",
    intent: "Teams and founders looking for a freelance Android or Kotlin developer.",
    scope: [
      "Kotlin & Java feature development and legacy module maintenance",
      "MVVM architecture with Hilt dependency injection and Retrofit networking",
      "Offline content sync, background scheduling with WorkManager and local persistence",
      "Play Store release readiness and production issue investigation",
    ],
    body: [
      "Native Android development is my core specialization. I build and maintain production Android applications using Kotlin and Java with structured MVVM architecture, Hilt dependency injection and Retrofit REST API integration.",
      "Whether you are extending an established product or shipping a defined milestone, my focus is reliable device behavior, clean API contracts and offline resilience where connectivity drops.",
      "Relevant production work includes SKANS Campus Insight (10K+ Google Play downloads) and Raabett (PayLink) (1K+ Google Play downloads).",
    ],
    process: [
      "Review existing repository, API contracts and target Android devices.",
      "Scope a focused milestone with clear acceptance criteria.",
      "Implement features with manual code review and verified builds.",
    ],
    relatedSlugs: ["campus-insight-ii-skans", "rabbet-paylink-fintech"],
    faqs: [
      {
        q: "Can you join an existing Kotlin or Java Android codebase?",
        a: "Yes. I regularly work in existing repositories using Kotlin and Java, extending features and stabilizing flows without unnecessary rewrites.",
      },
      {
        q: "Which Android libraries and patterns do you use?",
        a: "My confirmed production stack includes Kotlin, Java, MVVM, Hilt, Retrofit, Media3 ExoPlayer and WorkManager.",
      },
      {
        q: "Are you available for remote contracts across time zones?",
        a: "Yes. I am based in Lahore, Pakistan and collaborate remotely with teams in the US, UK, UAE and Europe.",
      },
    ],
  },
  {
    slug: "flutter-app-development",
    title: "Flutter App Development",
    metaTitle: "Hire a Remote Flutter Developer | Zain Saeed",
    metaDescription:
      "Remote Flutter developer, 5+ years shipping production apps. Build, rescue or upgrade your cross-platform app — start with a $99 app audit, low commitment.",
    keywords: ["hire flutter developer", "remote flutter developer", "flutter app development services"],
    relatedPosts: [{"title": "Fix Google Play 16 KB page size warning in Flutter", "href": "/blog/flutter-16-kb-page-size-google-play-fix-2027"}, {"title": "Cursor is now Grok Build: switch to Claude Code?", "href": "/blog/cursor-is-now-grok-build-claude-code-2027"}],
    summary:
      "Develop cross-platform mobile features, marketplace workflows and responsive interfaces using Flutter and Dart. My experience includes GetX, Riverpod, Provider and Stripe workflows.",
    intent: "Startups and product teams seeking Flutter app development services.",
    scope: [
      "Cross-platform mobile UI and marketplace workflows in Flutter and Dart",
      "State management with GetX, Riverpod or Provider following Clean Architecture",
      "REST API integration with Dio and structured navigation with go_router",
      "In-app Stripe payment workflows for booking and marketplace products",
    ],
    body: [
      "I develop cross-platform Flutter applications using Dart, focusing on responsive interfaces, predictable state management and reliable API communication via Dio.",
      "Depending on your existing codebase, I work comfortably with GetX, Riverpod or Provider and Clean Architecture patterns, as well as go_router navigation and Stripe payment flows.",
      "Relevant work includes BabySOS (an iOS childcare marketplace on the App Store with Stripe integration) and FoxtServe (a multi-role property services platform).",
    ],
    process: [
      "Align on your current state management setup (GetX, Riverpod or Provider) and API specs.",
      "Build responsive screens and wire REST and payment workflows.",
      "Verify behavior across target iOS and Android devices before handoff.",
    ],
    relatedSlugs: ["baby-sos-childcare", "foxtserve", "jkl-therapy-medical"],
    faqs: [
      {
        q: "Which Flutter state management libraries have you used in production?",
        a: "I have worked with GetX, Riverpod and Provider across marketplace, healthcare and service applications.",
      },
      {
        q: "Have you implemented payment workflows in Flutter?",
        a: "Yes. On BabySOS, I contributed to Stripe payment workflows alongside marketplace booking flows using GetX and MVVM.",
      },
    ],
  },
  {
    slug: "react-native-development",
    title: "React Native Development",
    metaTitle: "Hire a Remote React Native Developer | Zain Saeed",
    metaDescription:
      "Remote React Native developer, 5+ years in mobile and full-stack. Fix crashes or finish half-built apps. Start with a $99 audit and a clear fix plan.",
    keywords: ["hire react native developer", "expo developer", "react native app development"],
    relatedPosts: [],
    summary:
      "Build mobile features and API-connected interfaces using React Native, Expo and TypeScript.",
    intent: "Product teams hiring a React Native and Expo developer for mobile workflows.",
    scope: [
      "Cross-platform feature delivery with React Native, Expo and TypeScript",
      "API-connected operational dashboards, schedules and staff workflows",
      "Consistent behavior across Android and iOS builds",
    ],
    body: [
      "I contribute mobile features and API-connected user interfaces using React Native, Expo and TypeScript.",
      "This fits teams maintaining a TypeScript codebase across mobile and web who want practical feature delivery connected to live operational backends.",
      "Relevant work includes FoxtInn, a hospitality operations platform published across Google Play, the Apple App Store and the web.",
    ],
    process: [
      "Inspect the Expo / React Native project structure and TypeScript types.",
      "Deliver scoped screens and API integrations with manual code review.",
      "Test mobile flows on Android and iOS targets.",
    ],
    relatedSlugs: ["foxtinn-hotel-operations"],
    faqs: [
      {
        q: "Do you work with Expo managed workflows?",
        a: "Yes. My React Native work includes Expo and TypeScript in production hospitality workflows.",
      },
      {
        q: "Can you connect React Native screens to our existing web backend?",
        a: "Yes. I integrate mobile interfaces with REST APIs and real-time operational workflows.",
      },
    ],
  },
  {
    slug: "web-app-development",
    title: "Web and SaaS Development",
    metaTitle: "Hire a Remote Full-Stack Developer (Next.js) | Zain Saeed",
    metaDescription:
      "Remote full-stack developer (React, Next.js, Node.js), 5+ years. Booking pages from $149, web apps and dashboards. Live products, reply within 24 hours.",
    keywords: ["hire next.js developer", "saas development services", "remote react developer"],
    relatedPosts: [{"title": "Deploy Next.js 16 on Hostinger: fix Turbopack", "href": "/blog/deploy-nextjs-16-on-hostinger-fix-turbopack"}],
    summary:
      "Develop responsive web interfaces and multi-role business workflows using React, Next.js and Cloudflare technologies.",
    intent: "Founders and businesses building React, Next.js or Cloudflare-backed SaaS interfaces.",
    scope: [
      "Responsive React, Next.js and TypeScript web interfaces",
      "Multi-role dashboards, operational portals and customer booking flows",
      "Cloudflare Workers, D1 and Drizzle data integrations",
    ],
    body: [
      "Alongside native Android and Flutter apps, I build responsive web interfaces and multi-role business workflows using React, Next.js and TypeScript.",
      "My web work connects cleanly with existing REST APIs and Cloudflare technologies including Cloudflare Workers, D1 and Drizzle.",
      "Relevant work includes FoxtServe (property services platform using React and Cloudflare) and FoxtInn (hospitality SaaS built with React and Next.js).",
    ],
    process: [
      "Review user roles, core workflows and existing API or Cloudflare bindings.",
      "Build accessible, responsive interfaces with semantic HTML and TypeScript.",
      "Verify production builds, SEO fundamentals and deployment readiness.",
    ],
    relatedSlugs: ["foxtserve", "foxtinn-hotel-operations", "flutter-web-ecommerce"],
    faqs: [
      {
        q: "Can you build web portals that accompany our mobile apps?",
        a: "Yes. Both FoxtServe and FoxtInn pair mobile operational apps with web interfaces for teams and operators.",
      },
      {
        q: "Which web and edge technologies do you work with?",
        a: "React, Next.js, TypeScript, Cloudflare Workers, D1 and Drizzle.",
      },
    ],
  },
  {
    slug: "app-maintenance",
    title: "App Maintenance and Media",
    metaTitle: "Android App Maintenance and Rescue | Zain Saeed",
    metaDescription:
      "App crashing, rejected by Play, or abandoned by its developer? Remote app maintenance and rescue, 5+ years. Start with a $99 audit: diagnosis plus a fix plan.",
    keywords: ["android app maintenance", "app rescue developer", "exoplayer developer"],
    relatedPosts: [{"title": "Fix Google Play 16 KB page size warning", "href": "/blog/flutter-16-kb-page-size-google-play-fix-2027"}],
    summary:
      "Investigate mobile issues, extend existing features and integrate APIs. For media-focused products, I can contribute playback, signed-URL delivery and offline download workflows.",
    intent: "Teams needing Android app maintenance, API fixes or Media3 ExoPlayer media workflows.",
    scope: [
      "Bug investigation, stability fixes and incremental feature delivery",
      "Media3 ExoPlayer video playback integration and playback state handling",
      "Signed-URL content delivery and offline download workflows",
      "FLAG_SECURE screen capture deterrence on sensitive views",
    ],
    body: [
      "Production mobile applications require steady maintenance: tracking down edge-case bugs, extending features safely and keeping API integrations dependable.",
      "For media-focused products, I have hands-on experience with Media3 ExoPlayer playback, signed-URL content delivery, offline lesson downloads and FLAG_SECURE screen capture protection (note: FLAG_SECURE deters standard screenshots and recording rather than serving as complete DRM).",
      "Relevant work includes SKANS Campus Insight, an educational Android application with reported 10K+ Google Play downloads.",
    ],
    process: [
      "Reproduce reported issues and trace network, storage or playback state.",
      "Implement targeted fixes with manual code review.",
      "Verify offline, playback and API error states before release.",
    ],
    relatedSlugs: ["campus-insight-ii-skans", "rabbet-paylink-fintech"],
    faqs: [
      {
        q: "Can you help with Media3 ExoPlayer and offline downloads?",
        a: "Yes. I contributed Media3 ExoPlayer playback, signed-URL content delivery and offline download workflows for SKANS Campus Insight.",
      },
      {
        q: "Does FLAG_SECURE guarantee full DRM protection?",
        a: "No. FLAG_SECURE provides system-level screen capture protection on Android views, which deters casual capture, not complete DRM or guaranteed piracy prevention.",
      },
    ],
  },
];

export function getService(slug: string) {
  return SERVICE_PAGES.find((s) => s.slug === slug) || null;
}
