import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MENU } from "@/lib/menu";
import { PLANS, type PlanId } from "@/lib/plans";
import { catalogOptions } from "@/lib/catalog";
import { confirmOnlinePayment, startPlanPayment } from "@/lib/orders.functions";
import logo from "@/assets/logo.jpg.asset.json";

export const Route = createFileRoute("/subscription")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Gym Lovers Monthly Meal Plan — Better Bites Solan" },
      { name: "description", content: "High-protein monthly meal subscription for gym lovers in Solan. 26 fresh meals a month, delivered daily. Rated 4.8★." },
      { property: "og:title", content: "Gym Lovers Monthly Meal Plan — Better Bites" },
      { property: "og:description", content: "Protein bowls, PB sandwiches and rice cakes on a 26-day plan, delivered fresh across Solan." },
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

const WEEK = [
  { day: "Mon", meal: "Protein Oats Bowl", id: "protein-oats-bowl", focus: "Slow carbs for leg day" },
  { day: "Tue", meal: "Protein Fruit Bowl", id: "protein-fruit-bowl", focus: "Vitamins + recovery" },
  { day: "Wed", meal: "Chocolate Protein PB Sandwich", id: "choc-protein-pb-sandwich", focus: "Pre-workout fuel" },
  { day: "Thu", meal: "Protein Muesli Bowl", id: "protein-muesli-bowl", focus: "Fibre + steady energy" },
  { day: "Fri", meal: "Choco Protein PB Rice Cake", id: "choc-protein-pb-rice-cake", focus: "Light, quick carbs" },
  { day: "Sat", meal: "Protein Fruit Bowl", id: "protein-fruit-bowl", focus: "Refuel after a heavy week" },
];

const REVIEWS = [
  { name: "Rohit S.", tag: "Powerlifter, Chambaghat", text: "Muscle Builder plan is a game changer. The protein oats bowl after my morning session keeps me full till lunch. Gained 2 kg lean in a month." },
  { name: "Ananya T.", tag: "Student, Shoolini University", text: "Finally healthy food in Solan that actually tastes good. Fresh fruits every single day and always on time." },
  { name: "Vikram K.", tag: "CrossFit, Saproon", text: "Beast Mode = two solid meals sorted. The chocolate protein sandwich is unreal. Worth every rupee." },
  { name: "Neha P.", tag: "Yoga & running, Mall Road", text: "Loved that I could pause on travel days. Lean Start helped me stop skipping breakfast." },
  { name: "Arjun M.", tag: "Gym trainer, Kotlanala", text: "I recommend it to all my clients now. Clean ingredients, real portions, no junk." },
];

function Stars({ size = 18 }: { size?: number }) {
  return <span aria-label="5 out of 5 stars" style={{ color: gold, fontSize: size, letterSpacing: 2 }}>★★★★★</span>;
}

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
  const plan = checkoutPlan ? PLANS.find((p) => p.id === checkoutPlan) : null;

  return (
    <div style={{ minHeight: "100vh", background: cream, color: ink, fontFamily: '"DM Sans", system-ui, sans-serif' }}>
      <header style={{ maxWidth: 1240, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
          <img src={logo.url} alt="Better Bites logo" width={56} height={56} style={{ borderRadius: 999 }} />
          <span style={{ ...display, fontWeight: 800, fontSize: 24 }}>Better Bites</span>
        </Link>
        <Link to="/" style={{ fontWeight: 600, color: green }}>← Back to home</Link>
      </header>

      {/* Hero */}
      <section style={{ background: ink, color: cream }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "64px 24px", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px" }}>
            <span style={{ display: "inline-flex", gap: 8, alignItems: "center", background: gold, color: ink, fontWeight: 700, fontSize: 13, padding: "6px 14px", borderRadius: 999, letterSpacing: "0.06em", textTransform: "uppercase" }}>★ Star Seller · Gym Lovers Plan</span>
            <h1 style={{ ...display, fontWeight: 800, fontSize: "clamp(38px,5.5vw,68px)", lineHeight: 1.02, margin: "18px 0 16px", letterSpacing: "-0.03em" }}>Train hard.<br />We'll handle the protein.</h1>
            <p style={{ fontSize: 19, lineHeight: 1.55, opacity: 0.85, maxWidth: 520, margin: "0 0 24px" }}>A monthly high-protein meal plan built from our bestselling bowls, sandwiches and rice cakes — fresh every morning, delivered across Solan.</p>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
              <Stars size={22} />
              <strong style={{ fontSize: 20 }}>4.8</strong>
              <span style={{ opacity: 0.75 }}>from 120+ happy subscribers</span>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href="#plans" style={{ padding: "14px 26px", borderRadius: 999, background: gold, color: ink, fontWeight: 700, textDecoration: "none" }}>See plans</a>
              <a href="#week" style={{ padding: "14px 26px", borderRadius: 999, border: `1px solid ${cream}`, color: cream, fontWeight: 600, textDecoration: "none" }}>Weekly diet chart</a>
            </div>
          </div>
          <div style={{ flex: "1 1 360px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {["protein-fruit-bowl", "protein-oats-bowl", "choc-protein-pb-sandwich", "protein-muesli-bowl"].map((id, i) => (
              <img key={id} src={img(id)} alt={MENU.find((m) => m.id === id)?.name} style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 24, transform: i % 2 ? "translateY(24px)" : "none" }} />
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        {[["26", "fresh meals / month"], ["30 g", "protein per bowl"], ["₹173", "per meal on Muscle Builder"], ["0", "refined sugar or junk"]].map(([n, l]) => (
          <div key={l} style={{ background: "rgb(255,255,255)", border: `1px solid ${line}`, borderRadius: 20, padding: 20 }}>
            <div style={{ ...display, fontWeight: 800, fontSize: 34, color: green }}>{n}</div>
            <div style={{ color: muted }}>{l}</div>
          </div>
        ))}
      </section>

      {/* Plans */}
      <section id="plans" style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px" }}>
        <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(30px,4vw,48px)", margin: "0 0 8px", textAlign: "center" }}>Pick your plan</h2>
        <p style={{ color: muted, textAlign: "center", margin: "0 0 40px", fontSize: 18 }}>Monday to Saturday delivery · Pay online by UPI, card or net banking · Prices + 5% GST</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))", gap: 24, alignItems: "stretch" }}>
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
              <button type="button" onClick={() => setCheckoutPlan(p.id)} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 16, textAlign: "center", padding: "14px 20px", borderRadius: 999, border: 0, background: p.star ? gold : green, color: p.star ? ink : "rgb(255,255,255)", fontWeight: 700 }}>Order your Plan</button>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly chart */}
      <section id="week" style={{ background: "rgb(230,239,227)" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px" }}>
          <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(30px,4vw,48px)", margin: "0 0 8px" }}>Your weekly gym diet chart</h2>
          <p style={{ color: muted, margin: "0 0 32px", fontSize: 18 }}>Sample week on the Muscle Builder plan. Eat within 60 minutes of training for best recovery.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16 }}>
            {WEEK.map((w) => (
              <div key={w.day} style={{ background: "rgb(255,255,255)", borderRadius: 20, overflow: "hidden", border: `1px solid ${line}` }}>
                <img src={img(w.id)} alt={w.meal} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block" }} />
                <div style={{ padding: 16 }}>
                  <div style={{ fontWeight: 800, color: green, fontSize: 13, letterSpacing: "0.08em" }}>{w.day.toUpperCase()}</div>
                  <div style={{ fontWeight: 700, margin: "4px 0" }}>{w.meal}</div>
                  <div style={{ fontSize: 14, color: muted }}>{w.focus}</div>
                </div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13, color: muted, marginTop: 20 }}>Protein values are approximate. For medical conditions or allergies, please check with us before subscribing.</p>
        </div>
      </section>

      {/* Reviews */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 32 }}>
          <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(30px,4vw,48px)", margin: 0 }}>Loved by Solan's gym crowd</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Stars size={24} /><strong style={{ ...display, fontSize: 32 }}>4.8</strong><span style={{ color: muted }}>/ 5</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 20 }}>
          {REVIEWS.map((r) => (
            <figure key={r.name} style={{ margin: 0, background: "rgb(255,255,255)", border: `1px solid ${line}`, borderRadius: 24, padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
              <Stars />
              <blockquote style={{ margin: 0, fontSize: 17, lineHeight: 1.55, flex: 1 }}>"{r.text}"</blockquote>
              <figcaption><strong>{r.name}</strong><div style={{ fontSize: 14, color: muted }}>{r.tag}</div></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px 96px" }}>
        <div style={{ background: green, color: cream, borderRadius: 32, padding: "48px 32px", textAlign: "center" }}>
          <h2 style={{ ...display, fontWeight: 800, fontSize: "clamp(28px,4vw,44px)", margin: "0 0 10px" }}>Start Monday. Feel it by Friday.</h2>
          <p style={{ fontSize: 18, opacity: 0.85, margin: "0 0 24px" }}>Questions? WhatsApp +91 98162 14926 · Open 8:30 AM – 7:00 PM</p>
          <button type="button" onClick={() => setCheckoutPlan("muscle")} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 17, display: "inline-flex", padding: "16px 30px", borderRadius: 999, border: 0, background: gold, color: ink, fontWeight: 800 }}>Get the Star Seller plan</button>
        </div>
      </section>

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
            <button type="button" onClick={() => setPaid(null)} style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 16, fontWeight: 600, padding: "12px 26px", borderRadius: 999, border: 0, background: green, color: "rgb(255,255,255)" }}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

function PlanCheckout({ plan, onClose, onPaid }: { plan: (typeof PLANS)[number]; onClose: () => void; onPaid: (total: number) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const gst = Math.round(plan.price * 0.05);
  const total = plan.price + gst;

  async function pay() {
    if (!name.trim() || !/^\+?\d[\d\s]{8,14}$/.test(phone.trim()) || !address.trim()) {
      setError("Please fill in your name, a valid phone number and delivery address.");
      return;
    }
    setError("");
    setPaying(true);
    try {
      const details = { name: name.trim(), phone: phone.trim(), address: address.trim() };
      const o = await startPlanPayment({ data: { planId: plan.id, ...details } });
      await loadRazorpay();
      await new Promise<void>((resolve, reject) => {
        const rzp = new (window as unknown as { Razorpay: new (o: object) => { open: () => void } }).Razorpay({
          key: o.keyId, order_id: o.rzpOrderId, amount: o.amount, currency: "INR", name: "Better Bites", description: `${plan.name} monthly plan`,
          prefill: { name: details.name, contact: details.phone }, theme: { color: "#1f5a35" },
          handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            const v = await confirmOnlinePayment({ data: { orderId: o.orderId, ...resp } });
            v.ok ? resolve() : reject(new Error("We couldn't verify your payment. If money was deducted, please call us."));
          },
          modal: { ondismiss: () => reject(new Error("Payment cancelled. You can try again anytime.")) },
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
          <button type="button" aria-label="Close" onClick={onClose} style={{ cursor: "pointer", border: `1px solid ${line}`, background: cream, borderRadius: 999, width: 34, height: 34, fontSize: 16, fontFamily: "inherit" }}>✕</button>
        </div>
        <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Name<input style={{ ...input, marginTop: 4 }} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Phone<input style={{ ...input, marginTop: 4 }} value={phone} maxLength={16} inputMode="tel" onChange={(e) => setPhone(e.target.value)} /></label>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Delivery address<textarea style={{ ...input, marginTop: 4, minHeight: 70 }} value={address} maxLength={300} onChange={(e) => setAddress(e.target.value)} /></label>
        </div>
        <div style={{ borderTop: `1px solid ${line}`, marginTop: 18, paddingTop: 12, display: "grid", gap: 4, fontSize: 15 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>Plan price</span><span>₹{plan.price.toLocaleString("en-IN")}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>GST @ 5%</span><span>₹{gst.toLocaleString("en-IN")}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18 }}><span>Total</span><span>₹{total.toLocaleString("en-IN")}</span></div>
        </div>
        {error && <p role="alert" style={{ color: "rgb(180,40,30)", fontSize: 14, margin: "10px 0 0" }}>{error}</p>}
        <button type="button" onClick={pay} disabled={paying} style={{ marginTop: 16, width: "100%", cursor: paying ? "wait" : "pointer", opacity: paying ? 0.7 : 1, fontFamily: "inherit", fontSize: 17, fontWeight: 600, padding: "14px 20px", borderRadius: 999, border: 0, background: green, color: "rgb(255,255,255)" }}>
          {paying ? "Please wait…" : `Pay ₹${total.toLocaleString("en-IN")}`}
        </button>
        <p style={{ fontSize: 13, color: muted, marginTop: 10, textAlign: "center" }}>Secure payment by Razorpay — UPI, cards & net banking.</p>
      </div>
    </div>
  );
}
