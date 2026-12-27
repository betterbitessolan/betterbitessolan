export const FOOD_OFFER = { enabled: true, percent: 15, min_subtotal_exclusive: 200 };
export const offerLabel = () => `${FOOD_OFFER.percent}% off above ₹${FOOD_OFFER.min_subtotal_exclusive}`;
export function foodDiscount(subtotal: number) {
  return FOOD_OFFER.enabled && subtotal > FOOD_OFFER.min_subtotal_exclusive ? Math.round(subtotal * FOOD_OFFER.percent / 100) : 0;
}
export function offerProgress(subtotal: number) {
  if (!FOOD_OFFER.enabled) return '';
  const discount = foodDiscount(subtotal);
  return discount ? `${FOOD_OFFER.percent}% off applied, you save ₹${discount}` : `Add ₹${Math.max(0, FOOD_OFFER.min_subtotal_exclusive + 1 - subtotal)} more to get ${FOOD_OFFER.percent}% off`;
}
