import type { CartLine } from "@/lib/cart";

const SHOPIFY_API_VERSION = "2026-10";
const SHOPIFY_STORE_PERMANENT_DOMAIN = "purple-lemur-pm6o5-wvcehqvv.myshopify.com";
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
const SHOPIFY_STOREFRONT_TOKEN = "21d1a6417f065333d797e189656591de";

const v = (n: string) => `gid://shopify/ProductVariant/${n}`;

// Menu item / add-on id (plus option) -> Shopify product variant
export const VARIANTS: Record<string, string> = {
  "protein-fruit-bowl": v("68163017703703"),
  "protein-oats-bowl": v("68163018031383"),
  "protein-muesli-bowl": v("68163018326295"),
  "muesli-bowl::Milk": v("68163018686743"),
  "muesli-bowl::Greek Yogurt": v("68163018719511"),
  "overnight-oats": v("68163019276567"),
  "basic-fruit-bowl": v("68163019637015"),
  "choc-protein-pb-rice-cake": v("68163020423447"),
  "banana-pb-rice-cake": v("68163020652823"),
  "layered-pb-rice-cake": v("68163020980503"),
  "choc-protein-pb-sandwich": v("68163021209879"),
  "banana-pb-sandwich": v("68163021570327"),
  "triple-layer-pb-sandwich": v("68163021930775"),
  "extra-pb": v("68163022749975"),
  "extra-fruits": v("68163023077655"),
  "extra-muesli": v("68163023372567"),
  "nuts-seeds": v("68163023765783"),
  chia: v("68163024158999"),
  honey: v("68163025305879"),
};

export async function storefrontApiRequest(query: string, variables: Record<string, unknown> = {}) {
  const res = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 402) throw new Error("Online payment isn't active yet for this store.");
  if (!res.ok) throw new Error(`Shopify error ${res.status}`);
  const data = await res.json();
  if (data.errors) throw new Error(data.errors.map((e: { message: string }) => e.message).join(", "));
  return data;
}

const CART_CREATE = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }
`;

export interface Buyer { name: string; phone: string; address: string; note?: string }

/** Creates a Shopify cart with every line in the order and returns the checkout URL. */
export async function createCheckout(lines: CartLine[], buyer: Buyer): Promise<string> {
  const cartLines = lines.map((l) => {
    const id = VARIANTS[l.key] ?? VARIANTS[l.id];
    if (!id) throw new Error(`${l.name} can't be paid online yet.`);
    return { merchandiseId: id, quantity: l.qty };
  });
  const data = await storefrontApiRequest(CART_CREATE, {
    input: {
      lines: cartLines,
      note: [`Name: ${buyer.name}`, `Phone: ${buyer.phone}`, `Address: ${buyer.address}`, buyer.note ? `Request: ${buyer.note}` : ""].filter(Boolean).join("\n"),
      attributes: [
        { key: "Name", value: buyer.name },
        { key: "Phone", value: buyer.phone },
      ],
    },
  });
  const errs = data?.data?.cartCreate?.userErrors ?? [];
  if (errs.length) throw new Error(errs.map((e: { message: string }) => e.message).join(", "));
  const url = data?.data?.cartCreate?.cart?.checkoutUrl as string | undefined;
  if (!url) throw new Error("Couldn't start checkout.");
  const u = new URL(url);
  u.searchParams.set("channel", "online_store");
  return u.toString();
}
