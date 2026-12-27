export const PLANS = [
  {
    id: "lean",
    name: "Lean Start",
    tag: "For beginners & cutting",
    meals: "1 meal a day · 26 days",
    price: 3499,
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
    price: 4999,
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
    price: 7999,
    worth: 9100,
    protein: "61–72 g protein / day",
    perks: ["Protein bowl + Choco Protein PB sandwich daily", "1 free add-on daily", "Priority morning delivery", "Pause anytime (up to 8 days)"],
    star: false,
  },
] as const;

export type GymPlanId = (typeof PLANS)[number]['id'];

export const EVERYDAY_PLANS = [
  {
    id: 'everyday-start', name: 'Everyday Start', price: 2399,
    meals: '1 meal a day · 26 days', deliveryDays: 26, mealsPerDay: 1,
    tag: 'Simple daily variety',
    perks: ['6-meal rotation of PB sandwiches, rice cakes, oats and fruit', 'A different meal on consecutive delivery days', 'Monday to Saturday · Sundays off'],
    rotation: ['triple-layer-pb-sandwich', 'banana-pb-rice-cake', 'overnight-oats', 'banana-pb-sandwich', 'basic-fruit-bowl', 'layered-pb-rice-cake'],
  },
  {
    id: 'everyday-plus', name: 'Everyday Plus', price: 3299,
    meals: '1 meal a day · 26 days', deliveryDays: 26, mealsPerDay: 1,
    tag: 'More choice for busy days',
    perks: ['9-meal rotation with muesli, wraps and chocolate protein sandwiches', 'More variety than Everyday Start', 'Monday to Saturday · Sundays off'],
    rotation: ['triple-layer-pb-sandwich', 'banana-pb-rice-cake', 'overnight-oats', 'banana-pb-sandwich', 'basic-fruit-bowl', 'layered-pb-rice-cake', 'muesli-bowl', 'veg-corn-burst-wrap', 'choc-protein-pb-sandwich'],
  },
  {
    id: 'everyday-complete', name: 'Everyday Complete', price: 4599,
    meals: '1 meal a day · 26 days', deliveryDays: 26, mealsPerDay: 1,
    tag: 'Premium daily variety',
    perks: ['12-meal rotation with protein bowls, paneer wraps and jumbo sandwiches', 'Our widest everyday selection', 'Monday to Saturday · Sundays off'],
    rotation: ['overnight-oats', 'jumbo-paneer-crunch-sandwich', 'protein-fruit-bowl', 'veg-corn-burst-wrap', 'muesli-bowl', 'jumbo-organic-avocado-sandwich', 'protein-oats-bowl', 'banana-pb-sandwich', 'paneer-crunch-wrap', 'protein-muesli-bowl', 'jumbo-veg-corn-delight-sandwich', 'choc-protein-pb-sandwich'],
  },
] as const;

export const ALL_PLANS = [...PLANS, ...EVERYDAY_PLANS] as const;
export type PlanId = (typeof ALL_PLANS)[number]['id'];
export type EverydayPlanId = (typeof EVERYDAY_PLANS)[number]['id'];

export function everydayPlanDays(id: EverydayPlanId) {
  const plan = EVERYDAY_PLANS.find(p => p.id === id)!;
  const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;
  return Array.from({ length: plan.deliveryDays }, (_, i) => ({
    day: i + 1,
    dow: weekdays[i % weekdays.length]!,
    id: plan.rotation[i % plan.rotation.length]!,
    meals: plan.mealsPerDay,
  }));
}

export function getPlan(id: string) {
  return ALL_PLANS.find((p) => p.id === id);
}
