// GST applied on top of item prices: 5% total, split evenly as CGST 2.5% + SGST 2.5%.
// CGST and SGST are rounded so their sum is exactly the rounded 5% of the subtotal.
export function gstBreakdown(subtotal: number) {
  const gst = Math.round(subtotal * 0.05);
  const cgst = Math.round(gst / 2);
  const sgst = gst - cgst;
  return { cgst, sgst, gst, total: subtotal + gst };
}
