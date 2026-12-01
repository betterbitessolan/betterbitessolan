import { createFileRoute } from "@tanstack/react-router";
import { InfoSection, PublicPageLayout } from "@/components/PublicPageLayout";
import { SITE_ORIGIN } from "@/lib/public-content";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "About Better Bites — Healthy cloud kitchen in Solan" },
      { name: "description", content: "Meet Better Bites, a Solan cloud kitchen making fresh bowls, rice cakes and sandwiches without preservatives." },
      { property: "og:title", content: "About Better Bites — Healthy cloud kitchen in Solan" },
      { property: "og:description", content: "Fresh, made-to-order food with real ingredients and no preservatives in Solan." },
      { property: "og:url", content: `${SITE_ORIGIN}/about` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/about` }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PublicPageLayout eyebrow="About us" title="Fresh food, made with care in Solan.">
      <InfoSection title="A healthy cloud kitchen">
        <p style={{ margin: 0 }}>Better Bites is a cloud kitchen in Solan, Himachal Pradesh. We make fresh fruit and oat bowls, peanut butter rice cakes, multigrain sandwiches and subs for healthy eaters, busy families and gym lovers.</p>
      </InfoSection>
      <InfoSection title="Real ingredients, nothing unnecessary">
        <p style={{ margin: 0 }}>Every order is prepared after you place it. We use real ingredients, natural sweeteners and no preservatives, with nutrition information on our menu to help you choose what fits your day.</p>
      </InfoSection>
      <InfoSection title="Made for your routine">
        <p style={{ margin: 0 }}>Order a single meal for delivery within Solan, or choose a monthly gym meal plan for a simple high-protein routine. Our goal is straightforward: healthy food that actually tastes better.</p>
      </InfoSection>
    </PublicPageLayout>
  );
}
