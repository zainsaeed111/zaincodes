import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/LegalPageShell";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer & Affiliate Disclosure",
  description:
    "Editorial disclaimer, technical liability notice, and advertising/affiliate disclosure for ZainCodes.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <LegalPageShell
      eyebrow="Disclaimer"
      title="Editorial Disclaimer &amp; Disclosure"
      updatedAt="December 16, 2026"
    >
      <p>
        The tutorials, architecture comparisons, and deployment guides on <strong>{SITE_NAME}</strong> reflect
        practical software engineering experience at the time of writing. Frameworks, cloud pricing, and platform rules
        evolve rapidly—always check official documentation and test in staging before deploying to production.
      </p>

      <h2>1. Advertising &amp; Google AdSense</h2>
      <p>
        Blog articles on this website may display third-party advertisements served through Google AdSense. Ad
        placements are clearly separated from editorial prose and do not influence technical recommendations,
        benchmarks, or product comparisons.
      </p>

      <h2>2. Affiliate Links Disclosure</h2>
      <p>
        Some technical articles may include affiliate links to hosting providers, developer tools, or cloud services.
        If you sign up through an affiliate link, {SITE_NAME} may earn a referral commission at no extra cost to you.
        We only reference platforms and tools tested or verified in real engineering workflows.
      </p>

      <h2>3. No Professional Legal or Financial Advice</h2>
      <p>
        Nothing published on this site constitutes legal, compliance, tax, or financial advice. For questions regarding
        any article or disclosure, reach out on <Link href="/contact">/contact</Link> or review our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    </LegalPageShell>
  );
}
