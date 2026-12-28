import type { Metadata } from "next";
import { JetBrains_Mono, Manrope, Sora } from "next/font/google";
import Script from "next/script";
import { SiteHeader } from "@/components/SiteHeader";
import { getHomeContent } from "@/lib/content";
import { listPublishedPosts, repoPublishedPosts } from "@/lib/blog/queries";
import { getMonetizationConfig } from "@/lib/blog/monetization";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { CmsLiveSync } from "@/components/CmsLiveSync";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import { OG_COVER, SITE_NAME, SITE_URL } from "@/lib/site";
import { StructuredData } from "@/components/StructuredData";
import "./globals.css";
import "./portfolio-utilities.css";
import "./project-cover.css";
import "./portfolio.css";
import "./premium.css";

const display = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: "500", display: "swap" });

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zain Saeed | Software Engineer (Mobile & Full-Stack)",
    template: "%s | Zain Saeed",
  },
  description:
    "Software Engineer with 5+ years of production experience in mobile apps (Flutter, Android Kotlin), web backends and micro-SaaS products. Available remotely worldwide.",
  keywords: [
    "Zain Saeed",
    "ZainCodes",
    "Software Engineer",
    "Flutter cross-platform developer",
    "Android Kotlin native developer",
    "Full-stack micro-SaaS developer",
    "Next.js web admin backend",
    "Remote mobile and full-stack engineer",
  ],
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/icon-32.png", sizes: "32x32" },
      { url: "/brand/icon-16.png", sizes: "16x16" },
    ],
    apple: { url: "/brand/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  openGraph: { type: "website", siteName: SITE_NAME, images: [OG_COVER] },
  twitter: { card: "summary_large_image", images: [OG_COVER.url] },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let footerBlurb: string | null = null;
  let email: string | null = null;
  let social: Array<{ name: string; url: string }> = [];
  let whatsapp: string | null = null;
  let hasResume = false;
  let hasBlogPosts = false;
  let adsenseClientId: string | null = null;

  try {
    const [content, blogState, monetization] = await Promise.all([
      getHomeContent(),
      listPublishedPosts({ limit: 1 }).catch(() => ({ total: 0 })),
      getMonetizationConfig(),
    ]);
    footerBlurb = content.settings?.footerBlurb || null;
    email = content.contact?.email || null;
    social = (content.social || []).map((s) => ({ name: s.name, url: s.url }));
    whatsapp = content.settings?.whatsappE164 || content.contact?.phone || null;
    hasResume = Boolean(content.resume);
    hasBlogPosts = blogState.total > 0 || repoPublishedPosts().length > 0;
    adsenseClientId = monetization.enabled ? monetization.adsenseClientId : null;
  } catch {
    // DB may be down (Neon paused) — repo posts still make the blog real,
    // so nav/footer must keep linking to it for crawlers and readers.
    hasBlogPosts = repoPublishedPosts().length > 0;
  }

  const approvedSameAs = [
    "https://www.linkedin.com/in/zainsaeeddeveloper",
    "https://github.com/zainsaeed111",
  ];

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Blocking inline script — prevents dark flash in light mode */}
        <script id="theme-boot" dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        {GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
            </Script>
          </>
        ) : null}
        {adsenseClientId ? (
          <Script
            id="adsense-script"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClientId)}`}
            strategy="afterInteractive"
            crossOrigin="anonymous"
          />
        ) : null}
        <StructuredData
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Person",
                "@id": `${SITE_URL}/#person`,
                name: "Zain Saeed",
                url: SITE_URL,
                jobTitle: "Software Engineer",
                description:
                  "Remote Software Engineer with 5+ years of production experience in mobile apps (Flutter for cross-platform and Android Kotlin for native), full-stack web admin backends, and micro-SaaS products.",
                knowsAbout: [
                  "Android",
                  "Kotlin",
                  "Java",
                  "Flutter",
                  "Dart",
                  "React Native",
                  "Expo",
                  "React",
                  "Next.js",
                  "TypeScript",
                  "Mobile Media",
                  "Media3 ExoPlayer",
                  "Cloudflare Workers",
                ],
                sameAs: approvedSameAs,
                worksFor: { "@type": "Organization", name: "Kodex Technologies" },
                alumniOf: { "@type": "CollegeOrUniversity", name: "Superior University" },
                address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
              },
              {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                name: SITE_NAME,
                url: SITE_URL,
                publisher: { "@id": `${SITE_URL}/#person` },
              },
            ],
          }}
        />
        <ThemeProvider>
          <CmsLiveSync />
          <div className="site-shell">
            <SiteHeader hasResume={hasResume} hasBlogPosts={hasBlogPosts} social={social} />
            {children}
            <SiteFooter
              blurb={footerBlurb}
              email={email}
              whatsapp={whatsapp}
              social={social}
              hasResume={hasResume}
              hasBlogPosts={hasBlogPosts}
            />
            <WhatsAppFab e164={whatsapp} />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
