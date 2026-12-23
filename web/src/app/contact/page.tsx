import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";
import { getHomeContent } from "@/lib/content";
import { OG_COVER } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Contact Zain Saeed — Start a Project | ZainCodes" },
  description: "Tell Zain about your app or website project. WhatsApp, email or the contact form — replies within 24 hours. Start small with a $99 audit or $149 booking page.",
  alternates: { canonical: "/contact" },
  openGraph: { type: "website", title: "Contact Zain Saeed — Start a Project | ZainCodes", description: "Tell Zain about your app or website project. WhatsApp, email or the contact form — replies within 24 hours. Start small with a $99 audit or $149 booking page.", url: "/contact", images: [OG_COVER] },
  twitter: { card: "summary_large_image", title: "Contact Zain Saeed — Start a Project | ZainCodes", description: "Tell Zain about your app or website project. WhatsApp, email or the contact form — replies within 24 hours. Start small with a $99 audit or $149 booking page.", images: [OG_COVER.url] },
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
