import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/LegalPageShell";
import { getHomeContent } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for ZainCodes covering contact form data, analytics, cookies, and Google AdSense advertising disclosures.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicyPage() {
  const content = await getHomeContent().catch(() => null);
  const contactEmail = content?.contact?.email || null;

  return (
    <LegalPageShell eyebrow="Privacy Policy" title="Privacy Policy" updatedAt="December 16, 2026">
      <p>
        This Privacy Policy explains how <strong>{SITE_NAME}</strong> ({SITE_URL}), operated by Zain Saeed, collects,
        uses, and protects information when you visit this website, read technical articles, or submit a project
        inquiry.
      </p>

      <h2>1. Information We Collect</h2>
      <p>
        When you use the contact form on <Link href="/contact">/contact</Link>, we collect the name, email address,
        project details, and message you voluntarily submit solely to respond to your inquiry. We do not sell, rent, or
        trade personal contact information to third parties.
      </p>
      <p>
        Standard server and hosting logs may automatically record non-identifying technical metadata such as browser
        type, device viewport, referring page, and approximate request timestamps for security, rate limiting, and uptime
        monitoring.
      </p>

      <h2>2. Cookies and Analytics</h2>
      <p>
        {SITE_NAME} may use local browser storage (for example, to remember your light or dark theme preference) and
        analytics services such as Google Analytics 4 (GA4) to understand aggregate traffic patterns, popular tutorials,
        and page performance. You can disable cookies in your browser settings at any time.
      </p>

      <h2>3. Google AdSense &amp; Third-Party Advertising</h2>
      <p>
        When advertising is enabled on blog pages, third-party vendors—including Google—use cookies to serve ads based
        on a visitor&apos;s prior visits to {SITE_URL} or other websites on the internet.
      </p>
      <ul>
        <li>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit
          to this site and/or other sites on the internet.
        </li>
        <li>
          Users may opt out of personalized advertising by visiting{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          .
        </li>
        <li>
          Alternatively, you can opt out of a third-party vendor&apos;s use of cookies for personalized advertising by
          visiting{" "}
          <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
            www.aboutads.info
          </a>
          .
        </li>
      </ul>

      <h2>4. External Links</h2>
      <p>
        Articles and project case studies may link to external documentation, GitHub repositories, Google Play listings,
        or third-party software tools. We are not responsible for the privacy practices or content of external websites.
      </p>

      <h2>5. Data Retention &amp; Contact</h2>
      <p>
        Project inquiry messages are retained only as long as necessary for communication or active engineering
        engagements. If you want your inquiry deleted or have questions about this policy, reach out via the{" "}
        <Link href="/contact">contact page</Link>
        {contactEmail ? (
          <>
            {" "}
            or email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </>
        ) : null}
        .
      </p>
    </LegalPageShell>
  );
}
