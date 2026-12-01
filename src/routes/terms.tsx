import { createFileRoute } from "@tanstack/react-router";
import { InfoSection, PublicPageLayout } from "@/components/PublicPageLayout";
import { SITE_ORIGIN } from "@/lib/public-content";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Terms — Better Bites" },
      { name: "description", content: "Plain-language terms for ordering food and meal plans from Better Bites in Solan." },
      { property: "og:title", content: "Terms — Better Bites" },
      { property: "og:description", content: "Plain-language terms for Better Bites orders, payments and delivery." },
      { property: "og:url", content: `${SITE_ORIGIN}/terms` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/terms` }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <PublicPageLayout eyebrow="The basics" title="Ordering terms">
      <InfoSection title="Orders and availability">
        <p style={{ margin: 0 }}>Menu items, prices and availability may change. Your order is confirmed when we accept it. Please provide accurate contact and delivery details and check your order before paying.</p>
      </InfoSection>
      <InfoSection title="Payment and delivery">
        <p style={{ margin: 0 }}>Online payments are processed by our payment provider. Cash or UPI on delivery may also be available. Delivery is limited to Solan, and timings can vary with distance, weather and order volume.</p>
      </InfoSection>
      <InfoSection title="Food and meal plans">
        <p style={{ margin: 0 }}>Nutrition values are approximate. Meals may contain dairy, nuts and gluten; contact us before ordering if you have an allergy. Meal-plan deliveries, pauses and changes must be arranged with our team.</p>
      </InfoSection>
      <InfoSection title="Questions or problems">
        <p style={{ margin: 0 }}>Contact us promptly if something is wrong with your order. We will review the issue and explain the available replacement or refund options.</p>
      </InfoSection>
    </PublicPageLayout>
  );
}
