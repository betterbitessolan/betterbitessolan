import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MENU } from "@/lib/menu";
import { PLANS, EVERYDAY_PLANS, ALL_PLANS, everydayPlanDays, getPlan, type PlanId, type GymPlanId, type EverydayPlanId } from "@/lib/plans";
import { PLAN_DETAILS } from "@/lib/plan-details";
import { catalogOptions, useCatalog } from "@/lib/catalog";
import { useServerFn } from '@tanstack/react-start';
import { confirmOnlinePayment, startPlanPayment } from "@/lib/orders.functions";
import logo from "@/assets/logo.jpg.asset.json";
import { InstallAppButton } from "@/components/InstallAppButton";
import { normalizeIndianPhone } from '@/lib/customer-phone';
import { Button } from "@/components/ui/button";
import { VegMark } from "@/components/HomepageAdditions";
import { DeliveryAreaFields, type DeliveryArea } from '@/components/DeliveryAreaFields';
import { DeliverySchema, DELIVERY_NOTICE } from '@/lib/delivery';

export const Route = createFileRoute("/subscription")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Monthly Meal Plans — Better Bites Solan" },
      { name: "description", content: "Explore everyday monthly plans for students, shopkeepers and working people, plus high-protein gym plans. Delivery only in Solan, PIN 173212." },
      { property: "og:title", content: "Monthly Meal Plans — Better Bites Solan" },
      { property: "og:description", content: "Everyday plans from ₹2,399 and gym plans from ₹3,499, with fresh vegetarian meals in Solan. Prices plus 5% GST." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubscriptionPage,
});

const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };
const green = "rgb(31,90,53)";
const ink = "rgb(23,48,31)";
const muted = "rgb(90,99,87)";
const cream = "rgb(251,247,239)";
const line = "rgb(236,227,211)";
const gold = "rgb(232,163,23)";
const input = { width: "100%", boxSizing: "border-box", fontFamily: "inherit", fontSize: 16, padding: "12px 14px", borderRadius: 12, border: "1px solid rgb(214,203,184)", background: "rgb(255,255,255)", color: ink } as const;

const img = (id: string) => MENU.find((m) => m.id === id)?.image ?? "";


function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve();
    const el = document.createElement("script");
    el.src = "https://checkout.razorpay.com/v1/checkout.js";
    el.onload = () => resolve();
    el.onerror = () => reject(new Error("Couldn't load the payment window. Check your internet and try again."));
    document.body.appendChild(el);
  });
}

function SubscriptionPage() {
  const [checkoutPlan, setCheckoutPlan] = useState<PlanId | null>(null);
  const [paid, setPaid] = useState<{ plan: string; total: number } | null>(null);
  const plan = checkoutPlan ? getPlan(checkoutPlan) : null;

  return (
    <div className="bb-plans-page" style={{ minHeight: "100vh", background: cream, color: ink, fontFamily: '"DM Sans", system-ui, sans-serif' }}>
      <header className="bb-page-header" style={{ maxWidth: 1240, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
          <img src={logo.url} alt="Better Bites logo" width={56} height={56} style={{ borderRadius: 999 }} />
          <span className="bb-brand-name">Better Bites</span>
        </Link>
        <Link to="/" style={{ fontWeight: 600, color: green }}>← Back to home</Link>
      </header>

      {/* Hero */}
      <section style={{ background: ink, color: cream }}>
        <div className="bb-plans-hero" style={{ maxWidth: 1240, margin: "0 auto", padding: "64px 24px", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px" }}>
            <span style={{ display: "inline-flex", gap: 8, alignItems: "center", background: gold, color: ink, fontWeight: 700, fontSize: 13, padding: "6px 14px", borderRadius: 999, letterSpacing: "0.06em", textTransform: "uppercase" }}>Monthly meal plans</span>
            <h1 style={{ ...display, fontWeight: 800, fontSize: "clamp(38px,5.5vw,68px)", lineHeight: 1.02, margin: "18px 0 16px", letterSpacing: "-0.03em" }}>Your routine.<br />Our fresh meals.</h1>
            <p style={{ fontSize: 19, lineHeight: 1.55, opacity: 0.85, maxWidth: 520, margin: "0 0 24px" }}>For busy shopkeepers, students, working people and gym lovers. Explore fresh vegetarian monthly plans, delivered only to Solan, Himachal Pradesh, PIN 173212.</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href="#everyday-plans" style={{ padding: "14px 26px", borderRadius: 999, background: gold, color: ink, fontWeight: 700, textDecoration: "none" }}>Everyday plans</a>
              <a href="#plans" style={{ padding: "14px 26px", borderRadius: 999, border: `1px solid ${cream}`, color: cream, fontWeight: 600, textDecoration: "none" }}>Gym plans</a>
              <a href="#week" style={{ padding: "14px 26px", borderRadius: 999, border: `1px solid ${cream}`, color: cream, fontWeight: 600, textDecoration: "none" }}>Full meal calendars</a>
            </div>
          </div>
          <div style={{ flex: "1 1 360px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {["protein-fruit-bowl", "protein-oats-bowl", "choc-protein-pb-sandwich", "protein-muesli-bowl"].map((id, i) => (
              <img key={id} width={540} height={540} loading="lazy" decoding="async" src={img(id)} alt={MENU.find((m) => m.id === id)?.name} style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 24, transform: i % 2 ? "translateY(24px)" : "none" }} />
            ))}
          </div>
        </div>
      </section>

      <section id="everyday-plans" aria-labelledby="everyday-plans-heading" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 24px 0' }}>
        <h2 id="everyday-plans-heading" style={{ ...display, fontWeight: 800, fontSize: 'clamp(30px,4vw,48px)', margin: '0 0 12px' }}>Monthly plans for everyday life</h2>
        <p style={{ color: muted, fontSize: 18, lineHeight: 1.6 }}>For shopkeepers, students and working people. One fresh vegetarian meal a day for 26 delivery days — Monday to Saturday, with Sundays off.</p>
        <div className="bb-plan-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))', gap: 24 }}>
          {EVERYDAY_PLANS.map(p => <article key={p.id} aria-label={p.name} style={{ background: 'rgb(255,255,255)', border: `1px solid ${line}`, borderRadius: 28, padding: 28, display: 'flex', flexDirection: 'column' }}>
            <p style={{ color: green, fontWeight: 700 }}>{p.tag}</p>
            <h3 style={{ ...display, fontSize: 28, margin: '0 0 16px' }}>{p.name}</h3>
            <strong style={{ ...display, fontSize: 40, color: green }}>₹{p.price.toLocaleString('en-IN')}</strong>
            <p style={{ color: muted }}>per month · +5% GST</p>
            <p style={{ fontWeight: 700 }}>{p.meals}</p>
            <ul style={{ paddingLeft: 20, lineHeight: 1.7, flex: 1 }}>{p.perks.map(perk => <li key={perk}>{perk}</li>)}</ul>
            <p style={{ color: muted }}>About ₹{Math.round(p.price / p.deliveryDays)} per meal before GST</p>
            <Button type="button" onClick={() => setCheckoutPlan(p.id)} className="w-full">Order {p.name}</Button>
            <a href="#everyday-calendar" style={{ color: green, fontWeight: 700, marginTop: 16 }}>View daily meal calendars ↓</a>
          </article>)}
        </div>
      </section>

      <EverydayCalendars onOrder={setCheckoutPlan} />

      {/* Stats */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        {[["26", "fresh meals / month"], ["30 g", "avg protein per bowl"], [`₹${Math.round((PLANS.find(p => p.id === 'muscle')?.price ?? 0) / 26)}`, "per meal on Muscle Builder"], ["0", "refined sugar or junk"]].map(([n, l]) => (
          <div key={l} style={{ background: "rgb(255,255,255)", border: `1px solid ${line}`, borderRadius: 20, padding: 20 }}>
            <div style={{ ...display, fontWeight: 800, fontSize: 34, color: green }}>{n}</div>
            <div style={{ color: muted }}>{l}</div>
          </div>
        ))}
      </section>

      {/* Plans */}
      <section id="plans" style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px" }}>
        <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(30px,4vw,48px)", margin: "0 0 8px", textAlign: "center" }}>Gym Lovers monthly plans</h2>
        <p style={{ color: muted, textAlign: "center", margin: "0 0 40px", fontSize: 18 }}>Monday to Saturday delivery · Pay online by UPI, card or net banking · Prices + 5% GST</p>
        <div className="bb-plan-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))", gap: 24, alignItems: "stretch" }}>
          {PLANS.map((p) => (
            <div key={p.id} style={{ position: "relative", background: p.star ? ink : "rgb(255,255,255)", color: p.star ? cream : ink, border: p.star ? `2px solid ${gold}` : `1px solid ${line}`, borderRadius: 28, padding: 28, display: "flex", flexDirection: "column", gap: 14, boxShadow: p.star ? "0 24px 60px -20px rgba(23,48,31,0.5)" : "none", transform: p.star ? "scale(1.03)" : "none" }}>
              {p.star && <span style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: gold, color: ink, fontWeight: 800, fontSize: 13, padding: "6px 16px", borderRadius: 999, whiteSpace: "nowrap" }}>★ STAR SELLER</span>}
              <div style={{ fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", opacity: 0.7 }}>{p.tag}</div>
              <h3 style={{ ...display, fontWeight: 800, fontSize: 30, margin: 0 }}>{p.name}</h3>
              <div style={{ opacity: 0.8 }}>{p.meals}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ ...display, fontWeight: 800, fontSize: 44 }}>₹{p.price.toLocaleString("en-IN")}</span>
                <span style={{ textDecoration: "line-through", opacity: 0.55 }}>₹{p.worth.toLocaleString("en-IN")}</span>
              </div>
              <div style={{ fontWeight: 700, color: p.star ? gold : green }}>Save ₹{(p.worth - p.price).toLocaleString("en-IN")} · {p.protein}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: "4px 0 8px", display: "grid", gap: 10, flex: 1 }}>
                {p.perks.map((k) => <li key={k} style={{ display: "flex", gap: 10 }}><span style={{ color: p.star ? gold : green, fontWeight: 800 }}>✓</span>{k}</li>)}
              </ul>
              <Button type="button" onClick={() => setCheckoutPlan(p.id)} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 16, textAlign: "center", padding: "14px 20px", borderRadius: 999, border: 0, background: p.star ? gold : green, color: p.star ? ink : "rgb(255,255,255)", fontWeight: 700 }}>Order your Plan</Button>
            </div>
          ))}
        </div>
      </section>

      <PlanCalendars onOrder={setCheckoutPlan} />

      {/* CTA */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px 96px" }}>
        <div style={{ background: green, color: cream, borderRadius: 32, padding: "48px 32px", textAlign: "center" }}>
          <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(28px,4vw,44px)", margin: "0 0 10px" }}>Start Monday. Feel it by Friday.</h2>
          <p style={{ fontSize: 18, opacity: 0.85, margin: "0 0 24px" }}>Questions, pauses, swaps? WhatsApp +91 93170 50565 · Open 7:30 AM – 7:30 PM</p>
          <Button type="button" onClick={() => setCheckoutPlan("muscle")} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 17, display: "inline-flex", padding: "16px 30px", borderRadius: 999, border: 0, background: gold, color: ink, fontWeight: 800 }}>Get the Star Seller plan</Button>
        </div>
      </section>

      <footer style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px 36px", fontSize: 13, color: muted }}>
        <div>© 2026 Better Bites. All rights reserved.</div>
        <div>FSSAI Regd. No. 20926011001401 · GSTIN 02CPGPP0841F1ZA</div>
        <InstallAppButton />
      </footer>

      {plan && (
        <PlanCheckout
          plan={plan}
          onClose={() => setCheckoutPlan(null)}
          onPaid={(total) => { setPaid({ plan: plan.name, total }); setCheckoutPlan(null); }}
        />
      )}

      {paid && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(23,48,31,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, zIndex: 50 }}>
          <div style={{ background: "rgb(255,255,255)", borderRadius: 24, padding: 32, maxWidth: 440, width: "100%", textAlign: "center" }}>
            <h2 style={{ ...display, fontSize: 26, margin: "0 0 10px" }}>You're subscribed! 🎉</h2>
            <p style={{ fontSize: 17, margin: "0 0 20px" }}>Payment of ₹{paid.total.toLocaleString("en-IN")} received for the {paid.plan} plan. We'll call you to fix your start date and delivery time.</p>
            <p style={{ fontSize: 13, color: muted, margin: "0 0 20px" }}>FSSAI Regd. No. 20926011001401<br />GSTIN 02CPGPP0841F1ZA</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              <Link to="/my-orders" style={{ display: 'inline-flex', alignItems: 'center', padding: "12px 26px", borderRadius: 999, border: `1px solid ${green}`, color: green, fontWeight: 600, textDecoration: 'none' }}>Get order updates</Link>
              <Button type="button" onClick={() => setPaid(null)} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 16, fontWeight: 600, padding: "12px 26px", borderRadius: 999, border: 0, background: green, color: "rgb(255,255,255)" }}>Done</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlanCheckout({ plan, onClose, onPaid }: { plan: (typeof ALL_PLANS)[number]; onClose: () => void; onPaid: (total: number) => void }) {
  const startPayment = useServerFn(startPlanPayment);
  const confirmPayment = useServerFn(confirmOnlinePayment);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>({ city: 'Solan', state: 'Himachal Pradesh', postalCode: '' });
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const gst = Math.round(plan.price * 0.05);
  const total = plan.price + gst;

  async function pay() {
    const normalizedPhone = normalizeIndianPhone(phone);
    if (!name.trim() || !normalizedPhone || !address.trim()) {
      setError("Please fill in your name, a valid 10-digit Indian mobile number and delivery address.");
      return;
    }
    setError("");
    const delivery = DeliverySchema.safeParse({ address, ...deliveryArea });
    if (!delivery.success) {
      setError(delivery.error.issues[0]?.message ?? DELIVERY_NOTICE);
      return;
    }
    setPaying(true);
    try {
      const details = { name: name.trim(), phone: normalizedPhone, ...delivery.data };
      const o = await startPayment({ data: { planId: plan.id, ...details } });
      await loadRazorpay();
      await new Promise<void>((resolve, reject) => {
        const rzp = new (window as unknown as { Razorpay: new (o: object) => { open: () => void } }).Razorpay({
          key: o.keyId, order_id: o.rzpOrderId, amount: o.amount, currency: "INR", name: "Better Bites", description: `${plan.name} monthly plan`,
          prefill: { name: details.name, contact: details.phone }, theme: { color: "#1f5a35" },
          handler: async () => {
            const v = await confirmPayment({ data: { orderId: o.orderId, razorpayOrderId: o.rzpOrderId } });
            v.ok ? resolve() : reject(new Error("We couldn't verify your payment. If money was deducted, please call us."));
          },
          modal: {
              ondismiss: async () => {
                // A UPI payment can finish after the window closes, so check before calling it cancelled.
                const v = await confirmPayment({ data: { orderId: o.orderId, razorpayOrderId: o.rzpOrderId } }).catch(() => ({ ok: false }));
                v.ok ? resolve() : reject(new Error("Payment cancelled. You can try again anytime."));
              },
            },
        });
        rzp.open();
      });
      onPaid(o.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't start payment. Please try again.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={`Order the ${plan.name} plan`} style={{ position: "fixed", inset: 0, background: "rgba(23,48,31,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, zIndex: 50 }}>
      <div style={{ background: "rgb(255,255,255)", borderRadius: 24, padding: 28, maxWidth: 460, width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <h2 style={{ ...display, fontSize: 24, margin: "0 0 4px" }}>{plan.name} plan</h2>
            <p style={{ color: muted, margin: 0, fontSize: 14 }}>{plan.meals}</p>
          </div>
          <Button type="button" aria-label="Close" onClick={onClose} style={{ cursor: "pointer", border: `1px solid ${line}`, background: cream, borderRadius: 999, width: 34, height: 34, fontSize: 16, fontFamily: "inherit" }}>✕</Button>
        </div>
        <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Name<input style={{ ...input, marginTop: 4 }} autoComplete="name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Mobile number<input style={{ ...input, marginTop: 4 }} type="tel" autoComplete="tel" value={phone} maxLength={16} inputMode="tel" placeholder="98765 43210" onChange={(e) => setPhone(e.target.value)} /></label>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Delivery address<textarea style={{ ...input, marginTop: 4, minHeight: 70 }} autoComplete="street-address" value={address} maxLength={300} onChange={(e) => setAddress(e.target.value)} /></label>
          <DeliveryAreaFields value={deliveryArea} onChange={setDeliveryArea} />
        </div>
        <div style={{ borderTop: `1px solid ${line}`, marginTop: 18, paddingTop: 12, display: "grid", gap: 4, fontSize: 15 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>Plan price</span><span>₹{plan.price.toLocaleString("en-IN")}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>GST @ 5%</span><span>₹{gst.toLocaleString("en-IN")}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18 }}><span>Total</span><span>₹{total.toLocaleString("en-IN")}</span></div>
          <p style={{ fontSize: 12, color: muted, margin: "6px 0 0" }}>FSSAI Regd. No. 20926011001401<br />GSTIN 02CPGPP0841F1ZA</p>
        </div>
        {error && <p role="alert" style={{ color: "rgb(180,40,30)", fontSize: 14, margin: "10px 0 0" }}>{error}</p>}
        <Button type="button" onClick={pay} disabled={paying} style={{ marginTop: 16, width: "100%", cursor: paying ? "wait" : "pointer", opacity: paying ? 0.7 : 1, fontFamily: "inherit", fontSize: 17, fontWeight: 600, padding: "14px 20px", borderRadius: 999, border: 0, background: green, color: "rgb(255,255,255)" }}>
          {paying ? "Please wait…" : `Pay ₹${total.toLocaleString("en-IN")}`}
        </Button>
        <p style={{ fontSize: 13, color: muted, marginTop: 10, textAlign: "center" }}>Secure payment by Razorpay — UPI, cards & net banking.</p>
      </div>
    </div>
  );
}

function EverydayCalendars({ onOrder }: { onOrder: (id: PlanId) => void }) {
  const [selected, setSelected] = useState<EverydayPlanId>('everyday-start');
  const { menu } = useCatalog();
  const plan = EVERYDAY_PLANS.find(p => p.id === selected)!;
  return <section id="everyday-calendar" aria-labelledby="everyday-calendar-heading" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 24px' }}>
    <h2 id="everyday-calendar-heading" style={{ ...display, fontSize: 'clamp(30px,4vw,48px)', margin: '0 0 12px' }}>Everyday 26-day meal calendars</h2>
    <p style={{ color: muted, lineHeight: 1.6 }}>One meal per delivery day · Monday to Saturday · Sundays off. The rotation repeats through the month, without the same meal on consecutive days.</p>
    <div role="group" aria-label="Choose everyday calendar" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
      {EVERYDAY_PLANS.map(p => <Button key={p.id} variant={selected === p.id ? 'default' : 'outline'} aria-pressed={selected === p.id} onClick={() => setSelected(p.id)}>{p.name}</Button>)}
    </div>
    <h3 style={{ ...display, fontSize: 26 }}>{plan.name} · {plan.rotation.length} different meals</h3>
    <div role="list" aria-label={`${plan.name} meal calendar`} className="bb-calendar-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 12 }}>
      {everydayPlanDays(selected).map(day => {
        const live = menu.find(item => item.id === day.id);
        const reference = MENU.find(item => item.id === day.id);
        const item = live ?? reference;
        return <article role="listitem" key={day.day} style={{ border: `1px solid ${line}`, borderRadius: 16, overflow: 'hidden', background: 'rgb(255,255,255)' }}>
          {item && <img src={item.image} alt={item.name} width={320} height={200} loading="lazy" decoding="async" style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} />}
          <div style={{ padding: 12 }}><strong style={{ color: green, fontSize: 12 }}>DAY {day.day} · {day.dow}</strong><p style={{ margin: '8px 0', fontWeight: 700 }}><VegMark />{item?.name ?? 'Vegetarian meal'}</p><small style={{ color: muted }}>1 meal{!live ? ' · Contact us for availability' : ''}</small></div>
        </article>;
      })}
    </div>
    <p style={{ color: muted, lineHeight: 1.6 }}>These rotations are built from our existing menu. Meals may contain dairy, nuts and gluten; tell us about allergies before ordering.</p>
    <Button onClick={() => onOrder(selected)}>Order {plan.name} from calendar</Button>
  </section>;
}

function PlanCalendars({ onOrder }: { onOrder: (id: PlanId) => void }) {
  const [tab, setTab] = useState<GymPlanId>("muscle");
  const plan = PLANS.find((p) => p.id === tab);
  if (!plan) return null;
  const d = PLAN_DETAILS[tab];
  return (
    <section id="week" style={{ background: "rgb(230,239,227)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px" }}>
        <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(30px,4vw,48px)", margin: "0 0 8px" }}>Your 26-day meal calendar</h2>
        <p style={{ color: muted, margin: "0 0 24px", fontSize: 18 }}>Monday to Saturday · Sundays off. Pick a plan to see every day.</p>
        <div role="tablist" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 28 }}>
          {PLANS.map((p) => (
            <Button key={p.id} role="tab" aria-selected={tab === p.id} type="button" onClick={() => setTab(p.id)} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 15, fontWeight: 700, padding: "10px 20px", borderRadius: 999, border: `1px solid ${green}`, background: tab === p.id ? green : "rgb(255,255,255)", color: tab === p.id ? "rgb(255,255,255)" : green }}>{p.star ? "★ " : ""}{p.name}</Button>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
          <h3 style={{ ...display, fontWeight: 800, fontSize: 28, margin: 0 }}>{plan.name} <span style={{ color: green, fontWeight: 600, fontSize: 18 }}>· {d.motto}</span></h3>
          <a href={d.pdf} target="_blank" rel="noopener" style={{ fontWeight: 700, color: green }}>Download PDF ↓</a>
        </div>
        <div className="bb-calendar-stats" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12, marginBottom: 24 }}>
          {d.stats.map(([n, l]) => (
            <div key={l} style={{ background: ink, color: cream, borderRadius: 18, padding: 16 }}>
              <div style={{ ...display, fontWeight: 800, fontSize: 26, color: gold }}>{n}</div>
              <div style={{ fontSize: 14, opacity: 0.85 }}>{l}</div>
            </div>
          ))}
        </div>
        <div className="bb-calendar-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 10 }}>
          {d.days.map((x) => (
            <div key={x.day} style={{ background: "rgb(255,255,255)", borderRadius: 16, overflow: "hidden", border: `1px solid ${line}` }}>
              <img src={img(x.id)} alt={x.meal} loading="lazy" decoding="async" width={320} height={200} onError={(e) => { const el = e.currentTarget; if (el.dataset["retried"]) return; el.dataset["retried"] = "1"; el.src = `${img(x.id)}${img(x.id).includes("?") ? "&" : "?"}r=1`; }} style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover", display: "block" }} />
              <div style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 800, letterSpacing: "0.06em" }}>
                  <span style={{ color: muted }}>DAY {x.day} · {x.dow}</span><span style={{ color: green }}>{x.protein} g</span>
                </div>
                <div style={{ fontWeight: 700, margin: "4px 0 0", fontSize: 15 }}><VegMark />{x.meal}</div>
                {"extra" in x && x.extra && <div style={{ fontSize: 13, color: muted }}><VegMark />{x.extra}</div>}
                {tab === "beast" && <div style={{ fontSize: 13, color: muted }}><VegMark />+ Choc Protein PB Sandwich</div>}
              </div>
            </div>
          ))}
        </div>
        <div className="bb-calendar-details" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, marginTop: 32 }}>
          <div style={{ background: "rgb(255,255,255)", borderRadius: 20, padding: 20, border: `1px solid ${line}`, overflowX: "auto" }}>
            <h4 style={{ ...display, fontSize: 20, margin: "0 0 12px" }}>What's in each {d.unit === "bowl" ? "bowl" : "meal"}</h4>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead><tr style={{ textAlign: "left", color: muted }}><th style={{ padding: "6px 4px" }}>Meal</th><th>kcal</th><th>Protein</th><th>Carbs</th><th>Good fat</th></tr></thead>
              <tbody>{d.macros.map(([m, k, p, c, f]) => <tr key={m} style={{ borderTop: `1px solid ${line}` }}><td data-label="Meal" style={{ padding: "8px 4px", fontWeight: 600 }}><VegMark />{m}</td><td data-label="kcal">{k}</td><td data-label="Protein" style={{ color: green, fontWeight: 700 }}>{p} g</td><td data-label="Carbs">{c} g</td><td data-label="Good fat">{f} g</td></tr>)}</tbody>
            </table>
            <p style={{ fontSize: 13, color: muted, margin: "12px 0 0" }}>{d.macroNote}</p>
          </div>
          <div style={{ background: "rgb(255,255,255)", borderRadius: 20, padding: 20, border: `1px solid ${line}` }}>
            <h4 style={{ ...display, fontSize: 20, margin: "0 0 12px" }}>Get the most from it</h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              {d.tips.map((t) => <li key={t} style={{ display: "flex", gap: 10 }}><span style={{ color: green, fontWeight: 800 }}>✓</span>{t}</li>)}
            </ul>
            <Button type="button" onClick={() => onOrder(tab)} style={{ marginTop: 18, cursor: "pointer", fontFamily: "inherit", fontSize: 16, padding: "12px 22px", borderRadius: 999, border: 0, background: green, color: "rgb(255,255,255)", fontWeight: 700 }}>Order {plan.name}</Button>
          </div>
        </div>
        <p style={{ fontSize: 13, color: muted, marginTop: 20 }}>Nutrition values are approximate. Meals contain dairy, nuts and gluten.</p>
      </div>
    </section>
  );
}
