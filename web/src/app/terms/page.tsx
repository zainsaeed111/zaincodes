import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/LegalPageShell";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of Use for ZainCodes technical articles, code samples, and portfolio services.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPageShell eyebrow="Terms of Use" title="Terms of Use" updatedAt="December 16, 2026">
      <p>
        By accessing <strong>{SITE_NAME}</strong> ({SITE_URL}), you agree to the following terms governing the use of
        editorial content, tutorials, and code examples published on this site.
      </p>

      <h2>1. Use of Technical Tutorials &amp; Code Snippets</h2>
      <p>
        Code snippets shared in blog articles are provided for educational and software engineering reference. You are
        welcome to adapt and use tutorial snippets in your own applications, subject to testing and verification in your
        own environment. Republishing full articles verbatim without written permission is prohibited.
      </p>

      <h2>2. Intellectual Property</h2>
      <p>
        Original branding, portfolio case studies, screenshots, and written articles belong to Zain Saeed unless
        otherwise attributed to their respective owners. Third-party trademarks, SDK names, and framework logos belong to
        their respective copyright holders.
      </p>

      <h2>3. Engineering Services &amp; Inquiries</h2>
      <p>
        Information on <Link href="/services">/services</Link> and <Link href="/projects">/projects</Link> is
        informational and does not constitute a binding commercial contract. All paid engineering work is governed by a
        separate written scope and agreement.
      </p>

      <h2>4. Limitation of Liability</h2>
      <p>
        All guides, deployment steps, and configuration snippets are provided &ldquo;as is&rdquo; without warranties of
        any kind. You are solely responsible for verifying security, backups, and compatibility before applying changes
        to production infrastructure.
      </p>

      <h2>5. Updates to These Terms</h2>
      <p>
        These terms may be updated as new features or content sections are added. Questions can be sent via{" "}
        <Link href="/contact">/contact</Link>.
      </p>
    </LegalPageShell>
  );
}
