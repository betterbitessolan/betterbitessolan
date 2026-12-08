import { describe, expect, it } from "vitest";
import { findPayment, isPaidInFull, toPaise } from "@/lib/payment-proof";

describe("online payment proof", () => {
  it("charges the saved total in paise", () => {
    expect(toPaise(314)).toBe(31400);
  });

  it("marks an order paid only when Razorpay reports it paid for the full saved total", () => {
    expect(isPaidInFull({ status: "paid", amount_paid: 31400 }, 31400)).toBe(true);
    expect(isPaidInFull({ status: "paid", amount_paid: 100 }, 31400)).toBe(false);
    expect(isPaidInFull({ status: "attempted", amount_paid: 0 }, 31400)).toBe(false);
    expect(isPaidInFull({ status: "created", amount_paid: null }, 31400)).toBe(false);
  });

  it("ignores failed payments and payments for a different amount", () => {
    const payments = [
      { id: "pay_failed", status: "failed", amount: 31400 },
      { id: "pay_small", status: "captured", amount: 100 },
      { id: "pay_ok", status: "captured", amount: 31400 },
    ];
    expect(findPayment(payments, "captured", 31400)?.id).toBe("pay_ok");
    expect(findPayment(payments, "authorized", 31400)).toBeUndefined();
  });
});
