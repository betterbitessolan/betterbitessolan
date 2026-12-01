import { createFileRoute } from "@tanstack/react-router";
import { InfoSection, PublicPageLayout } from "@/components/PublicPageLayout";
import { INSTAGRAM_URL, OPENING_HOURS, PHONE_DISPLAY, PHONE_E164, SITE_ORIGIN, WHATSAPP_URL } from "@/lib/public-content";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Contact Better Bites — Solan" },
      { name: "description", content: "Call or WhatsApp Better Bites in Solan. Open daily 7:30 AM–7:30 PM for fresh bowls, sandwiches and gym meal plans." },
      { property: "og:title", content: "Contact Better Bites — Solan" },
      { property: "og:description", content: "Order fresh Better Bites meals by website, phone or WhatsApp in Solan." },
      { property: "og:url", content: `${SITE_ORIGIN}/contact` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/contact` }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PublicPageLayout eyebrow="Contact" title="Let’s get something fresh to you.">
      <InfoSection title="Order or ask a question">
        <address style={{ fontStyle: "normal", display: "grid", gap: 12 }}>
          <span>Solan, Himachal Pradesh</span>
          <span>{OPENING_HOURS}</span>
          <a href={`tel:${PHONE_E164}`}>Call {PHONE_DISPLAY}</a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener">WhatsApp {PHONE_DISPLAY}</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener">Instagram @betterbites_solan</a>
        </address>
      </InfoSection>
      <InfoSection title="Delivery and orders">
        <p style={{ margin: 0 }}>We deliver within Solan. Place a regular order through the website, or message us on WhatsApp for help with an order or a monthly gym meal plan.</p>
      </InfoSection>
    </PublicPageLayout>
  );
}
