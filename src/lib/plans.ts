export const PLANS = [
  {
    id: "lean",
    name: "Lean Start",
    tag: "For beginners & cutting",
    meals: "1 meal a day · 26 days",
    price: 2999,
    worth: 3900,
    protein: "19–23 g protein / meal",
    perks: ["Rotating PB sandwiches, rice cakes & overnight oats", "Pre- or post-workout timing", "Free delivery in Solan", "Pause anytime (up to 4 days)"],
    star: false,
  },
  {
    id: "muscle",
    name: "Muscle Builder",
    tag: "Star Seller · most loved",
    meals: "1 protein bowl a day · 26 days",
    price: 4499,
    worth: 5200,
    protein: "25–36 g protein / bowl",
    perks: ["Protein Fruit, Oats & Muesli bowls on rotation", "1 free add-on daily (PB, nuts or chia)", "Free delivery in Solan", "Pause anytime (up to 6 days)", "Weekly menu on WhatsApp"],
    star: true,
  },
  {
    id: "beast",
    name: "Beast Mode",
    tag: "For bulking & 2-a-day training",
    meals: "2 meals a day · 52 meals",
    price: 7799,
    worth: 9100,
    protein: "61–72 g protein / day",
    perks: ["Protein bowl + Choco Protein PB sandwich daily", "1 free add-on daily", "Priority morning delivery", "Pause anytime (up to 8 days)"],
    star: false,
  },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export function getPlan(id: string) {
  return PLANS.find((p) => p.id === id);
}
