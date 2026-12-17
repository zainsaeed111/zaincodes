import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";
import { getHomeContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Zain Saeed | Discuss Your Android or Mobile Project",
  description:
    "Need a Kotlin developer, Flutter engineer or support for an existing mobile and web product? Share your requirements, stack and timeline.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const content = await getHomeContent().catch(() => null);
  return (
    <main className="portfolio-home contact-page">
      <ContactSection
        standalone
        email={content?.contact?.email || "iamzainofficial4211@gmail.com"}
        phone={content?.contact?.phone || "+92-304-9057852"}
        location={content?.contact?.location || "Lahore, Pakistan"}
        whatsapp={content?.settings?.whatsappE164 || content?.contact?.phone || "+92-304-9057852"}
        social={
          content?.social?.length
            ? content.social
            : [
                { name: "GitHub", url: "https://github.com/zainsaeed111" },
                { name: "LinkedIn", url: "https://www.linkedin.com/in/zainsaeeddeveloper" },
              ]
        }
      />
    </main>
  );
}
