// Automatic food offers are switched off at the owner's request (2026-12-27).
// The shape stays published on /api/public/menu so existing app consumers keep working.
export const FOOD_OFFER = { enabled: false, percent: 0, min_subtotal_exclusive: 0 };
