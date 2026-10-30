import { describe, expect, it } from "vitest";
import { gstBreakdown } from "@/lib/gst";

describe("GST breakdown", () => {
  it("adds 5% GST split evenly as CGST and SGST on top of the subtotal", () => {
    const b = gstBreakdown(160);
    expect(b.cgst).toBe(4);
    expect(b.sgst).toBe(4);
    expect(b.gst).toBe(8);
    expect(b.total).toBe(168);
  });

  it("keeps CGST + SGST equal to 5% of the subtotal when the split rounds unevenly", () => {
    const b = gstBreakdown(100);
    expect(b.cgst + b.sgst).toBe(5);
    expect(b.total).toBe(105);
  });

  it("leaves a zero subtotal unchanged", () => {
    expect(gstBreakdown(0)).toEqual({ cgst: 0, sgst: 0, gst: 0, total: 0 });
  });
});
