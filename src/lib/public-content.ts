export const SITE_ORIGIN = "https://dailybetterbites.com";
export const PUBLIC_CONTENT_DATE = "2026-12-01";
export const PHONE_DISPLAY = "+91 70186 14926";
export const PHONE_E164 = "+917018614926";
export const WHATSAPP_URL = "https://wa.me/917018614926";
export const INSTAGRAM_URL = "https://instagram.com/betterbites_solan";
export const OPENING_HOURS = "Open daily 7:30 AM – 7:30 PM";

export type PublicCatalogItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  kcal: number | null;
  protein: number | null;
};

function absoluteSiteUrl(path: string) {
  return new URL(path, `${SITE_ORIGIN}/`).href;
}

function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function homeStructuredData(items: PublicCatalogItem[], logoPath: string) {
  const menuItems = items.filter((item) => item.category !== "Add-ons");
  const categories = [...new Set(menuItems.map((item) => item.category))];
  const menu = {
    "@type": "Menu",
    "@id": `${SITE_ORIGIN}/#menu`,
    name: "Better Bites Menu",
    url: `${SITE_ORIGIN}/#menu`,
    hasMenuSection: categories.map((category) => ({
      "@type": "MenuSection",
      name: category,
      hasMenuItem: menuItems
        .filter((item) => item.category === category)
        .map((item) => ({
          "@type": "MenuItem",
          "@id": `${SITE_ORIGIN}/#menu-item-${encodeURIComponent(item.id)}`,
          name: item.name,
          description: item.description,
          offers: {
            "@type": "Offer",
            price: String(item.price),
            priceCurrency: "INR",
            url: `${SITE_ORIGIN}/order`,
          },
          ...(item.kcal != null || item.protein != null
            ? {
                nutrition: {
                  "@type": "NutritionInformation",
                  ...(item.kcal != null ? { calories: `${item.kcal} calories` } : {}),
                  ...(item.protein != null ? { proteinContent: `${item.protein} g` } : {}),
                },
              }
            : {}),
        })),
    })),
  };

  return jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Restaurant", "FoodEstablishment"],
        "@id": `${SITE_ORIGIN}/#restaurant`,
        name: "Better Bites",
        description:
          "Healthy cloud kitchen in Solan serving fresh fruit & oat bowls, peanut butter rice cakes and multigrain sandwiches, made to order with no preservatives.",
        url: `${SITE_ORIGIN}/`,
        logo: absoluteSiteUrl(logoPath),
        image: [`${SITE_ORIGIN}/better-bites-protein-bowl.jpg`],
        servesCuisine: ["Healthy", "Breakfast", "Bowls", "Sandwiches"],
        priceRange: "₹100–₹500",
        telephone: "+91-7018614926",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Solan",
          addressRegion: "Himachal Pradesh",
          addressCountry: "IN",
        },
        areaServed: "Solan",
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "07:30",
          closes: "19:30",
        },
        hasMenu: { "@id": `${SITE_ORIGIN}/#menu` },
        acceptsReservations: false,
        sameAs: [INSTAGRAM_URL],
        potentialAction: {
          "@type": "OrderAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_ORIGIN}/order`,
            actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"],
          },
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        name: "Better Bites",
        url: `${SITE_ORIGIN}/`,
      },
      menu,
    ],
  });
}

function markdownText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/([\[\]*_`])/g, "\\$1").replace(/\s+/g, " ").trim();
}

export function catalogMarkdown(items: PublicCatalogItem[]) {
  const lines = [
    "# Better Bites",
    "",
    "> Healthy cloud kitchen in Solan, Himachal Pradesh, serving fresh bowls, peanut butter rice cakes and multigrain sandwiches, plus monthly gym meal plans. Open daily 7:30 AM – 7:30 PM. Order on the website or WhatsApp +91 70186 14926.",
    "",
    "Better Bites makes every order fresh with real ingredients and no preservatives. Delivery is available within Solan.",
    "",
    "## Pages",
    "",
    `- [Home](${SITE_ORIGIN}/): Fresh food, bestsellers and ordering options.`,
    `- [Menu](${SITE_ORIGIN}/#menu): Bowls, rice cakes, sandwiches, subs and add-ons.`,
    `- [Gym meal plans](${SITE_ORIGIN}/subscription): Monthly high-protein meal subscriptions.`,
    `- [About](${SITE_ORIGIN}/about): About our Solan cloud kitchen.`,
    `- [Contact](${SITE_ORIGIN}/contact): Phone, WhatsApp, Instagram and opening hours.`,
    `- [Terms](${SITE_ORIGIN}/terms): Plain-language ordering terms.`,
    `- [Privacy](${SITE_ORIGIN}/privacy): How order information is used.`,
    "",
    "## Menu",
    "",
    ...items.map(
      (item) =>
        `- **${markdownText(item.name)}** — ₹${item.price} (${markdownText(item.category)}): ${markdownText(item.description)}`,
    ),
    "",
  ];
  return lines.join("\n");
}
