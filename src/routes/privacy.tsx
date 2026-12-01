import { createFileRoute } from "@tanstack/react-router";
import { InfoSection, PublicPageLayout } from "@/components/PublicPageLayout";
import { SITE_ORIGIN } from "@/lib/public-content";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Privacy — Better Bites" },
      { name: "description", content: "How Better Bites uses customer details for orders, payments, delivery and support." },
      { property: "og:title", content: "Privacy — Better Bites" },
      { property: "og:description", content: "Plain-language privacy information for Better Bites customers." },
      { property: "og:url", content: `${SITE_ORIGIN}/privacy` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/privacy` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <PublicPageLayout eyebrow="Your information" title="Privacy, in plain language">
      <InfoSection title="What we collect">
        <p style={{ margin: 0 }}>When you order, we collect the details needed to prepare and deliver it, such as your name, phone number, delivery address, order choices and payment status.</p>
      </InfoSection>
      <InfoSection title="How we use it">
        <p style={{ margin: 0 }}>We use these details to process payments, deliver orders, manage meal plans, answer questions and keep necessary business records. We do not sell your personal information.</p>
      </InfoSection>
      <InfoSection title="Service providers and retention">
        <p style={{ margin: 0 }}>Payment, hosting and communication providers may process information only as needed to provide their services. We keep order records for as long as reasonably required for support, accounting and legal obligations.</p>
      </InfoSection>
      <InfoSection title="Your choices">
        <p style={{ margin: 0 }}>Contact us by phone or WhatsApp to ask about your order information, correct it or raise a privacy concern.</p>
      </InfoSection>
    </PublicPageLayout>
  );
}
