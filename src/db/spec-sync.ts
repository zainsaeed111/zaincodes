export type SpecMigrator = {
  exec: (sql: string) => Promise<void>;
  query: <T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ) => Promise<{ rows: T[] }>;
};

const APPROVED_SERVICES = [
  {
    slug: "android-app-development",
    title: "Native Android Development",
    summary:
      "Build and improve Android apps using Kotlin and Java, with API integration, maintainable architecture and offline functionality. I can help extend an existing app or implement a defined feature.",
    body: "Native Android engineering focused on Kotlin, Java interop, MVVM, Hilt, Retrofit and offline-capable workflows. Relevant work includes SKANS Campus Insight and Raabett (PayLink).",
    capabilities: ["Kotlin & Java", "MVVM & Hilt", "Retrofit REST APIs", "Offline & WorkManager"],
    href: "/services/android-app-development",
    sortOrder: 0,
  },
  {
    slug: "flutter-app-development",
    title: "Flutter App Development",
    summary:
      "Develop cross-platform mobile features, marketplace workflows and responsive interfaces using Flutter and Dart. My experience includes GetX, Riverpod, Provider and Stripe workflows.",
    body: "Cross-platform mobile development with Flutter and Dart, clean state management (GetX, Riverpod, Provider), go_router navigation, Dio networking and Stripe payment workflows. Relevant work includes BabySOS and FoxtServe.",
    capabilities: ["Flutter & Dart", "GetX, Riverpod & Provider", "Stripe workflows", "Dio & REST APIs"],
    href: "/services/flutter-app-development",
    sortOrder: 1,
  },
  {
    slug: "react-native-development",
    title: "React Native Development",
    summary: "Build mobile features and API-connected interfaces using React Native, Expo and TypeScript.",
    body: "Cross-platform mobile application workflows with React Native, Expo and TypeScript for multi-role operational teams. Relevant work includes FoxtInn.",
    capabilities: ["React Native", "Expo", "TypeScript", "API-connected mobile UI"],
    href: "/services/react-native-development",
    sortOrder: 2,
  },
  {
    slug: "web-app-development",
    title: "Web and SaaS Development",
    summary:
      "Develop responsive web interfaces and multi-role business workflows using React, Next.js and Cloudflare technologies.",
    body: "Responsive web interfaces, admin consoles and multi-role SaaS workflows built with React, Next.js, TypeScript, Cloudflare Workers, D1 and Drizzle. Relevant work includes FoxtServe and FoxtInn.",
    capabilities: ["React & Next.js", "TypeScript", "Cloudflare Workers & D1", "Drizzle ORM"],
    href: "/services/web-app-development",
    sortOrder: 3,
  },
  {
    slug: "app-maintenance",
    title: "App Maintenance and Media",
    summary:
      "Investigate mobile issues, extend existing features and integrate APIs. For media-focused products, I can contribute playback, signed-URL delivery and offline download workflows.",
    body: "Targeted feature delivery, bug investigation, API integration and Media3 ExoPlayer playback with signed-URL delivery, FLAG_SECURE screen protection and offline download workflows. Relevant work includes SKANS Campus Insight.",
    capabilities: ["Media3 ExoPlayer", "Signed-URL delivery", "Offline downloads", "API integration & fixes"],
    href: "/services/app-maintenance",
    sortOrder: 4,
  },
];

export const APPROVED_PROJECTS = [
  {
    slug: "campus-insight-ii-skans",
    title: "SKANS Campus Insight",
    category: "mobile-app-development",
    typeSlugs: ["mobile-app-development"],
    isFeatured: 1,
    sortOrder: 1,
    description:
      "An education application supporting digital learning and institutional workflows. I contributed to secure video playback, signed-URL content delivery, FLAG_SECURE screen capture protection and offline downloads. The app has a reported 10K+ Google Play downloads.",
    longDescription:
      "SKANS Campus Insight is a native Android LMS and institutional learning application. My contributions focused on secure video playback with Media3 ExoPlayer, signed-URL content delivery, FLAG_SECURE screen capture protection, offline lesson downloads, Zoom SDK live class integration and PDFTron document viewing.",
    problem:
      "Students needed dependable access to video lectures, live sessions and course documents on Android devices, including offline playback and screen capture deterrence on protected lesson views.",
    solution:
      "Contributed to native Android modules using Kotlin, Hilt, Retrofit and Media3 ExoPlayer with signed-URL media fetching, FLAG_SECURE flags on sensitive screens, offline lesson storage, Zoom SDK and PDFTron.",
    architecture: "Kotlin, MVVM, Hilt dependency injection, Retrofit networking, Media3 ExoPlayer and WorkManager.",
    technologies: ["Kotlin", "Hilt", "Retrofit", "Media3 ExoPlayer", "Zoom SDK", "PDFTron"],
    features: [
      "Media3 ExoPlayer video playback with signed-URL content delivery",
      "FLAG_SECURE screen capture protection on sensitive lesson views",
      "Offline lesson downloads for low-connectivity study",
      "Zoom SDK and PDFTron integration for classes and documents",
    ],
    highlights: ["Reported 10K+ Google Play downloads", "Native Android educational media and offline workflows"],
    playStoreLink: "https://play.google.com/store/apps/details?id=com.dev.skanscampus",
    liveLink: null,
  },
  {
    slug: "foxtserve",
    title: "FoxtServe",
    category: "full-stack-development",
    typeSlugs: ["full-stack-development", "mobile-app-development", "web-development"],
    isFeatured: 1,
    sortOrder: 3,
    description:
      "A multi-role property services platform covering mobile and web workflows. I contributed to application features across Flutter, React and Cloudflare.",
    longDescription:
      "FoxtServe is a multi-role property services platform connecting customers, operators and service workflows across mobile and web interfaces. My contributions spanned Flutter mobile workflows, React web interfaces and Cloudflare Workers/D1 backend integrations.",
    problem:
      "Property service teams and customers needed coordinated booking, dispatch and multi-role operational workflows across mobile and web surfaces.",
    solution: "Contributed application features across Flutter mobile views, React web portals and Cloudflare-backed API workflows.",
    architecture: "Flutter client features, React web interface and Cloudflare Workers / D1 integration.",
    technologies: ["Flutter", "Dart", "React", "Cloudflare Workers", "D1"],
    features: [
      "Multi-role property services mobile and web workflows",
      "Cross-platform Flutter and React feature delivery",
      "Cloudflare-backed API and data workflows",
    ],
    highlights: ["Production property technology SaaS platform", "Spans mobile and web workflows"],
    playStoreLink: null,
    liveLink: "https://foxtserve.com",
  },
  {
    slug: "foxtinn-hotel-operations",
    title: "FoxtInn",
    category: "full-stack-development",
    typeSlugs: ["full-stack-development", "mobile-app-development", "web-development"],
    isFeatured: 1,
    sortOrder: 2,
    description:
      "A hospitality operations platform for hotel teams. I contributed to mobile and web operational workflows using React Native, Expo, React and Next.js.",
    longDescription:
      "FoxtInn is a hospitality SaaS platform built for hotel staff and operations teams across mobile and web. My contributions covered mobile and web operational workflows using React Native, Expo, React and Next.js.\n\nApp Store: https://apps.apple.com/om/app/foxtinn-team-operations/id6761507697",
    problem: "Hotel teams needed coordinated mobile and web workflows for daily operations, schedules, time clock and housekeeping.",
    solution: "Contributed operational features across the React Native (Expo) mobile application and the React / Next.js web interface.",
    architecture: "React Native and Expo mobile application paired with a React and Next.js web operations platform.",
    technologies: ["React Native", "Expo", "React", "Next.js", "TypeScript"],
    features: [
      "Mobile and web operational workflows for hotel teams",
      "Shift scheduling, housekeeping and time-clock views",
      "Published across web, Google Play and Apple App Store",
    ],
    highlights: ["Live hospitality SaaS across web, Android and iOS", "Built with React Native, Expo, React and Next.js"],
    playStoreLink: "https://play.google.com/store/apps/details?id=com.foxtcon.foxtinn",
    liveLink: "https://www.foxtinn.com",
  },
  {
    slug: "baby-sos-childcare",
    title: "BabySOS",
    category: "mobile-app-development",
    typeSlugs: ["mobile-app-development"],
    isFeatured: 1,
    sortOrder: 4,
    description:
      "An iOS childcare marketplace built with Flutter. I contributed to marketplace workflows, state management and Stripe payment integration using GetX and MVVM.",
    longDescription:
      "BabySOS is an on-demand childcare marketplace available on iOS. My contributions focused on Flutter marketplace workflows, GetX and MVVM state management, and Stripe payment integration.",
    problem: "Parents and caregivers needed a structured mobile marketplace for childcare requests, bookings and in-app payments.",
    solution: "Contributed marketplace features in Flutter using GetX and MVVM patterns alongside Stripe payment workflows and REST API integration.",
    architecture: "Flutter MVVM with GetX state management and Stripe payment workflow integration.",
    technologies: ["Flutter", "Dart", "GetX", "MVVM", "Stripe", "REST APIs"],
    features: [
      "On-demand childcare marketplace and booking workflows",
      "GetX and MVVM state management structure",
      "Stripe payment integration for bookings",
    ],
    highlights: ["Published on the Apple App Store", "Stripe payment and booking marketplace workflows"],
    playStoreLink: "https://apps.apple.com/us/app/babysos-childcare-on-demand/id6785345774",
    liveLink: "https://babysosapp.com",
  },
  {
    slug: "beep",
    title: "Beep",
    category: "full-stack-development",
    typeSlugs: ["full-stack-development", "mobile-app-development"],
    isFeatured: 1,
    sortOrder: 0,
    coverUrl: "/projects/beep/cover-3screens.webp",
    thumbnailUrl: "/projects/beep/cover-3screens.webp",
    showcaseMode: "slideshow",
    showcaseImageOrder: [
      "/projects/beep/cover-3screens.webp",
      "/projects/beep/cover-driver-3screens.webp",
      "/projects/beep/cover-ride-3screens.webp",
      "/projects/beep/beep-ride-cover.png",
    ],
    screenshots: [
      { url: "/projects/beep/cover-3screens.webp", alt: "Beep mobile app 3-screen studio showcase", isCover: true },
      { url: "/projects/beep/cover-driver-3screens.webp", alt: "Beep driver activity, earnings and profile screens", isCover: false },
      { url: "/projects/beep/cover-ride-3screens.webp", alt: "Beep ride booking, food menu and trip receipt screens", isCover: false },
      { url: "/projects/beep/beep-ride-cover.png", alt: "Beep Ride booking to arrival flow", isCover: false },
      { url: "/projects/beep/customer-home.png", alt: "Beep customer home screen", isCover: false },
      { url: "/projects/beep/customer-options.png", alt: "Beep ride and delivery options", isCover: false },
      { url: "/projects/beep/customer-receipt.png", alt: "Beep trip receipt screen", isCover: false },
      { url: "/projects/beep/customer-food.png", alt: "Beep food delivery browse screen", isCover: false },
      { url: "/projects/beep/customer-menu.png", alt: "Beep restaurant menu screen", isCover: false },
      { url: "/projects/beep/driver-delivery.png", alt: "Beep driver delivery workflow", isCover: false },
      { url: "/projects/beep/driver-activity.png", alt: "Beep driver activity feed", isCover: false },
      { url: "/projects/beep/driver-earnings.png", alt: "Beep driver earnings summary", isCover: false },
      { url: "/projects/beep/driver-profile.png", alt: "Beep driver profile screen", isCover: false },
    ],
    description:
      "A ride-sharing and food-delivery platform built with a Flutter mobile app for riders, drivers and vendors alongside a Next.js operations console.",
    longDescription:
      "Beep combines ride-sharing and food-delivery workflows in a single Flutter application alongside a Next.js web console. My contributions covered rider, driver and vendor mobile workflows using Riverpod, go_router, Dio and Socket.IO updates, as well as the Next.js operations interface.",
    problem:
      "Riders, drivers, food vendors and operations staff needed coordinated real-time trip and delivery workflows without maintaining separate mobile apps.",
    solution:
      "Contributed multi-role mobile workflows in Flutter with Riverpod, go_router and Dio alongside a Next.js operations console.",
    architecture: "Flutter mobile client (Riverpod, go_router, Dio, Socket.IO) paired with a TypeScript and Next.js operations console.",
    technologies: ["Flutter", "Dart", "Riverpod", "go_router", "Dio", "TypeScript", "Next.js", "Socket.IO"],
    features: [
      "Rider, driver and vendor workflows inside one Flutter app",
      "Real-time trip and order status updates via Socket.IO",
      "Next.js administrative and operations console",
    ],
    highlights: ["Multi-role ride-sharing and food-delivery workflows", "Flutter + Riverpod + Next.js operations console"],
    playStoreLink: null,
    liveLink: null,
  },
  {
    slug: "rabbet-paylink-fintech",
    title: "Raabett (PayLink)",
    category: "mobile-app-development",
    typeSlugs: ["mobile-app-development"],
    isFeatured: 0,
    sortOrder: 4,
    description:
      "A native Android fintech application. I contributed to Android application workflows. The app has a reported 1K+ Google Play downloads.",
    longDescription:
      "Raabett (PayLink) is a native Android fintech application. My contributions covered Android application workflows and API-connected mobile screens.",
    problem: "Users needed reliable native Android workflows for mobile financial transactions.",
    solution: "Contributed native Android application workflows connected to backend financial APIs.",
    architecture: "Native Android architecture with Retrofit and REST API integration.",
    technologies: ["Kotlin", "Java", "MVVM", "Retrofit", "REST APIs"],
    features: ["Native Android fintech user workflows", "API-connected mobile financial interfaces"],
    highlights: ["Reported 1K+ Google Play downloads", "Production native Android fintech experience"],
    playStoreLink: "https://play.google.com/store/apps/details?id=com.raabett.paylink_android",
    liveLink: null,
  },
  {
    slug: "parrotpal-ai-calorie-tracker",
    title: "ParrotPal",
    category: "mobile-app-development",
    typeSlugs: ["mobile-app-development"],
    isFeatured: 0,
    sortOrder: 5,
    description:
      "An Android calorie-tracking application with AI-enabled functionality and ZXing barcode scanning. I worked on calorie-tracking and scanning features.",
    longDescription:
      "ParrotPal is an Android nutrition and calorie-tracking application combining AI-enabled functionality with ZXing barcode scanning. My contributions focused on calorie-tracking and barcode-scanning workflows.",
    problem: "Users tracking daily nutrition needed fast food logging via barcode scanning and AI-assisted calorie tracking on Android.",
    solution: "Worked on Android calorie-tracking features and ZXing barcode scanning integration.",
    architecture: "Native Android UI with ZXing barcode scanning and REST API integration.",
    technologies: ["Kotlin", "Android", "ZXing", "REST APIs"],
    features: ["ZXing barcode scanning for packaged food items", "Daily calorie-tracking and nutrition logging workflows"],
    highlights: ["Native Android barcode scanning and calorie tracking"],
    playStoreLink: null,
    liveLink: null,
  },
  {
    slug: "forsa-multivendor-ecommerce",
    title: "Forsa",
    category: "mobile-app-development",
    typeSlugs: ["mobile-app-development"],
    isFeatured: 0,
    sortOrder: 6,
    description: "An Android multi-vendor e-commerce application. I contributed to buyer and vendor mobile workflows.",
    longDescription:
      "Forsa is an Android multi-vendor e-commerce application. My contributions covered buyer and vendor mobile marketplace workflows.",
    problem: "Buyers and vendors needed dedicated mobile workflows for browsing, ordering and managing marketplace items on Android.",
    solution: "Contributed native Android buyer and vendor workflows connected to marketplace REST APIs.",
    architecture: "Native Android multi-vendor marketplace client with REST API integration.",
    technologies: ["Kotlin", "Java", "Android", "REST APIs"],
    features: ["Buyer browsing and ordering mobile workflows", "Vendor marketplace workflows on Android"],
    highlights: ["Multi-vendor marketplace mobile workflows"],
    playStoreLink: null,
    liveLink: null,
  },
  {
    slug: "jkl-therapy-medical",
    title: "JKL Therapy",
    category: "mobile-app-development",
    typeSlugs: ["mobile-app-development"],
    isFeatured: 0,
    sortOrder: 7,
    description: "A Flutter healthcare application. I contributed to mobile healthcare features and Provider-based state management.",
    longDescription:
      "JKL Therapy is a Flutter healthcare application. My contributions covered mobile healthcare features and Provider-based state management.",
    problem: "Healthcare users needed structured mobile flows with predictable state management across screens.",
    solution: "Contributed Flutter healthcare UI features using Provider state management and REST API integration.",
    architecture: "Flutter application structured with Provider state management.",
    technologies: ["Flutter", "Dart", "Provider", "REST APIs"],
    features: ["Mobile healthcare user workflows", "Provider-based state management"],
    highlights: ["Flutter healthcare feature delivery"],
    playStoreLink: null,
    liveLink: null,
  },
  {
    slug: "flutter-web-ecommerce",
    title: "Flutter Web E-Commerce",
    category: "web-development",
    typeSlugs: ["web-development", "mobile-app-development"],
    isFeatured: 0,
    sortOrder: 8,
    description: "A responsive shopping interface developed using Flutter Web. I contributed to responsive shopping interfaces.",
    longDescription:
      "Flutter Web E-Commerce is a responsive web shopping interface built with Flutter Web. My contributions focused on responsive shopping interfaces across desktop and mobile viewports.",
    problem: "Storefront shopping screens needed consistent responsive layouts across desktop, tablet and mobile browser widths.",
    solution: "Contributed responsive shopping interface components using Flutter Web.",
    architecture: "Flutter Web responsive storefront UI.",
    technologies: ["Flutter Web", "Dart", "Responsive UI"],
    features: ["Responsive storefront layouts across viewport sizes", "Shopping interface components built in Flutter Web"],
    highlights: ["Responsive Flutter Web storefront UI"],
    playStoreLink: null,
    liveLink: null,
  },
];

const SKILL_GROUPS = [
  { title: "Android", icon: "mobile", items: ["Kotlin", "Java", "MVVM", "Hilt", "Retrofit", "Media3 ExoPlayer", "WorkManager"] },
  { title: "Flutter", icon: "layers", items: ["Flutter", "Dart", "Riverpod", "GetX", "Provider", "go_router", "Dio", "Clean Architecture"] },
  { title: "Web & Cross-Platform", icon: "web", items: ["React Native", "Expo", "React", "TypeScript", "Next.js", "Cloudflare Workers", "D1", "Drizzle"] },
  { title: "Integrations & Tools", icon: "tools", items: ["REST APIs", "Firebase", "Stripe", "Socket.IO", "Git", "GitHub Actions", "Postman", "Cursor", "Google Antigravity"] },
];

export async function applySpecMigration(client: SpecMigrator) {
  const heroTitle = "Software Engineer";
  const heroDesc =
    "I specialize in mobile application development—building cross-platform products with Flutter and native Android apps with Kotlin—backed by full-stack product engineering. With 5+ years of production experience, I ship micro-SaaS platforms, web admin backends, AI-enabled features, and scalable mobile & web apps remotely for international teams.";

  const heroRows = await client.query<{ id: number }>("SELECT id FROM hero_content LIMIT 1");
  if (heroRows.rows.length) {
    await client.query(
      "UPDATE hero_content SET badge = $1, badge_enabled = 1, greeting = $2, title = $3, description = $4, avatar_url = $5, stat_apps = 10, stat_years = 5, stat_satisfaction = 0, updated_at = NOW() WHERE id = $6",
      ["Available for Remote Contracts & Full-Time Roles", "Hi, I'm Zain Saeed", heroTitle, heroDesc, "/profile-hero.jpg", heroRows.rows[0].id],
    );
  } else {
    await client.query(
      "INSERT INTO hero_content (badge, badge_enabled, greeting, title, description, avatar_url, stat_apps, stat_years, stat_satisfaction) VALUES ($1, 1, $2, $3, $4, $5, 10, 5, 0)",
      ["Available for Remote Contracts & Full-Time Roles", "Hi, I'm Zain Saeed", heroTitle, heroDesc, "/profile-hero.jpg"],
    );
  }

  const aboutIntro =
    "I am Zain Saeed, a Software Engineer specializing in mobile application development (Flutter for cross-platform & Android Kotlin for native) alongside full-stack product engineering. Since September 2022, I have worked at Kodex Technologies shipping production apps across education, hospitality, fintech, healthcare, and e-commerce.\n\nBeyond mobile clients, I build complete micro-SaaS products, web admin backends, REST APIs, payment workflows, and AI-powered product features. Every release is backed by manual architecture review and automated CI testing. Available remotely worldwide.";
  const aboutRows = await client.query<{ id: number }>("SELECT id FROM about_content LIMIT 1");
  if (aboutRows.rows.length) {
    await client.query(
      "UPDATE about_content SET subtitle = $1, intro_title = $2, intro_text = $3, location = $4, email = $5, phone = $6, company = $7, experience_summary = $8, education_summary = $9, updated_at = NOW() WHERE id = $10",
      [
        "Mobile Apps (Flutter for Cross-Platform · Android Kotlin for Native) · Full-Stack & Micro-SaaS",
        "Zain Saeed — Software Engineer (Mobile & Full-Stack)",
        aboutIntro,
        "Available Remotely (Worldwide)",
        "iamzainofficial4211@gmail.com",
        "+92-304-9057852",
        "Kodex Technologies",
        "Sep 2022 – Present",
        "BS Computer Science, Superior University, 2019–2023",
        aboutRows.rows[0].id,
      ],
    );
  }

  await client.exec("DELETE FROM social_links");
  await client.query("INSERT INTO social_links (name, icon, url, sort_order) VALUES ($1, $2, $3, 0)", [
    "GitHub",
    "github",
    "https://github.com/zainsaeed111",
  ]);
  await client.query("INSERT INTO social_links (name, icon, url, sort_order) VALUES ($1, $2, $3, 1)", [
    "LinkedIn",
    "linkedin",
    "https://www.linkedin.com/in/zainsaeeddeveloper",
  ]);

  await client.exec("DELETE FROM experience_entries");
  await client.query(
    "INSERT INTO experience_entries (title, company, location, start_date, end_date, summary, sort_order) VALUES ($1, $2, $3, $4, $5, $6, 0)",
    [
      "Full-Stack & Mobile App Developer (Flutter · Android Kotlin)",
      "Kodex Technologies",
      "Remote · Worldwide",
      "Sep 2022",
      "Present",
      "Contributing to production mobile and full-stack web products across education, hospitality, fintech, healthcare, and e-commerce.",
    ],
  );

  await client.exec("DELETE FROM education_entries");
  await client.query(
    "INSERT INTO education_entries (school, degree, start_date, end_date, summary, sort_order) VALUES ($1, $2, $3, $4, $5, 0)",
    ["Superior University", "BS Computer Science", "2019", "2023", "BS Computer Science, Superior University, 2019–2023"],
  );

  await client.exec("DELETE FROM skills");
  await client.exec("DELETE FROM skill_categories");
  for (const [idx, group] of SKILL_GROUPS.entries()) {
    const inserted = await client.query<{ id: number }>(
      "INSERT INTO skill_categories (title, icon, sort_order) VALUES ($1, $2, $3) RETURNING id",
      [group.title, group.icon, idx],
    );
    const catId = inserted.rows[0]?.id;
    if (!catId) continue;
    for (const [sIdx, name] of group.items.entries()) {
      await client.query(
        "INSERT INTO skills (category_id, name, level, sort_order) VALUES ($1, $2, 90, $3)",
        [catId, name, sIdx],
      );
    }
  }

  await client.exec("UPDATE services SET status = 'draft', updated_at = NOW()");
  for (const svc of APPROVED_SERVICES) {
    const existing = await client.query<{ id: number }>("SELECT id FROM services WHERE slug = $1 LIMIT 1", [svc.slug]);
    if (existing.rows.length) {
      await client.query(
        "UPDATE services SET title = $1, summary = $2, body = $3, capabilities = $4::jsonb, href = $5, status = 'published', sort_order = $6, updated_at = NOW() WHERE id = $7",
        [svc.title, svc.summary, svc.body, JSON.stringify(svc.capabilities), svc.href, svc.sortOrder, existing.rows[0].id],
      );
    } else {
      await client.query(
        "INSERT INTO services (slug, title, summary, body, capabilities, href, status, sort_order) VALUES ($1, $2, $3, $4, $5::jsonb, $6, 'published', $7)",
        [svc.slug, svc.title, svc.summary, svc.body, JSON.stringify(svc.capabilities), svc.href, svc.sortOrder],
      );
    }
  }

  // Keep public slider controls disabled by default and sync updated footer blurb & remote availability.
  await client.query(
    "UPDATE site_settings SET show_slider_controls = 0, footer_blurb = $1, updated_at = NOW()",
    [
      "Software Engineer building mobile apps (Flutter & Android Kotlin), web admin backends, and micro-SaaS products. Available remotely worldwide.",
    ],
  );
  await client.query(
    "UPDATE contact_content SET location = $1, updated_at = NOW()",
    ["Available Remotely (Worldwide)"],
  );

  // Only keep the 9 approved projects published; preserve others as draft.
  await client.exec("UPDATE projects SET status = 'draft', is_featured = 0, updated_at = NOW()");
  const typesRes = await client.query<{ id: number; slug: string }>("SELECT id, slug FROM project_types");
  const typeIdBySlug = new Map(typesRes.rows.map((r) => [r.slug, r.id]));

  const defaultOrgs = JSON.stringify([{ name: "Kodex Technologies", url: "https://kodextech.com" }]);

  for (const p of APPROVED_PROJECTS) {
    const existing = await client.query<{ id: number }>("SELECT id FROM projects WHERE slug = $1 LIMIT 1", [p.slug]);
    const item = p as typeof p & {
      coverUrl?: string;
      thumbnailUrl?: string;
      showcaseMode?: string;
      showcaseImageOrder?: string[];
      screenshots?: Array<{ url: string; alt: string; isCover: boolean }>;
    };
    const showcaseMode = item.showcaseMode || (p.slug === "foxtinn-hotel-operations" ? "slideshow" : "static");
    const interval = p.slug === "foxtinn-hotel-operations" ? 5000 : 4200;
    const coverUrl = item.coverUrl ?? null;
    const thumbnailUrl = item.thumbnailUrl ?? null;
    const showcaseOrderJson = JSON.stringify(item.showcaseImageOrder || []);
    let projectId: number;
    if (existing.rows.length) {
      projectId = existing.rows[0].id;
      await client.query(
        `UPDATE projects SET title = $1, category = $2, work_context = 'organization', organizations = $3::jsonb, needs_group_review = 0,
         description = $4, long_description = $5, problem = $6, solution = $7, architecture = $8,
         technologies = $9::jsonb, features = $10::jsonb, highlights = $11::jsonb,
         cover_url = $12, thumbnail_url = $13, showcase_mode = $14, showcase_autoplay = 1,
         slideshow_interval_ms = $15, showcase_image_order = $16::jsonb, is_featured = $17,
         play_store_link = $18, live_link = $19, github_link = NULL, status = 'published', sort_order = $20, updated_at = NOW()
         WHERE id = $21`,
        [
          p.title,
          p.category,
          defaultOrgs,
          p.description,
          p.longDescription,
          p.problem,
          p.solution,
          p.architecture,
          JSON.stringify(p.technologies),
          JSON.stringify(p.features),
          JSON.stringify(p.highlights),
          coverUrl,
          thumbnailUrl,
          showcaseMode,
          interval,
          showcaseOrderJson,
          p.isFeatured,
          p.playStoreLink,
          p.liveLink,
          p.sortOrder,
          projectId,
        ],
      );
    } else {
      const ins = await client.query<{ id: number }>(
        `INSERT INTO projects (slug, title, category, work_context, organizations, needs_group_review, description, long_description,
         problem, solution, architecture, technologies, features, highlights, cover_url, thumbnail_url, showcase_mode,
         showcase_autoplay, slideshow_interval_ms, showcase_image_order, is_featured, play_store_link, live_link, github_link,
         status, sort_order)
         VALUES ($1, $2, $3, 'organization', $4::jsonb, 0, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12::jsonb, $13, $14, $15,
         1, $16, $17::jsonb, $18, $19, $20, NULL, 'published', $21) RETURNING id`,
        [
          p.slug,
          p.title,
          p.category,
          defaultOrgs,
          p.description,
          p.longDescription,
          p.problem,
          p.solution,
          p.architecture,
          JSON.stringify(p.technologies),
          JSON.stringify(p.features),
          JSON.stringify(p.highlights),
          coverUrl,
          thumbnailUrl,
          showcaseMode,
          interval,
          showcaseOrderJson,
          p.isFeatured,
          p.playStoreLink,
          p.liveLink,
          p.sortOrder,
        ],
      );
      projectId = ins.rows[0].id;
    }

    await client.query("DELETE FROM project_images WHERE project_id = $1", [projectId]);
    if (item.screenshots?.length) {
      for (const [imgIdx, shot] of item.screenshots.entries()) {
        await client.query(
          "INSERT INTO project_images (project_id, url, alt, sort_order, is_cover) VALUES ($1, $2, $3, $4, $5)",
          [projectId, shot.url, shot.alt, imgIdx, shot.isCover],
        );
      }
    }
    await client.query("DELETE FROM project_type_links WHERE project_id = $1", [projectId]);
    for (const [idx, slug] of p.typeSlugs.entries()) {
      const typeId = typeIdBySlug.get(slug);
      if (typeId) {
        await client.query(
          "INSERT INTO project_type_links (project_id, type_id, sort_order) VALUES ($1, $2, $3)",
          [projectId, typeId, idx],
        );
      }
    }
  }
}
