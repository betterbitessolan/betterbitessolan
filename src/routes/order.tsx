import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { buildWhatsAppOrder, whatsappLink, orderReference } from '@/lib/whatsapp-order';
import { readRepeatOrder, saveRepeatOrder, forgetRepeatOrder } from '@/lib/repeat-order';
import { offerLabel, offerProgress } from '@/lib/offer';
import { useKitchenOpen } from '@/components/OrderingUpgrade';
import { formatDeliveryAddress } from '@/lib/delivery';
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { calculatePricing } from "@/lib/pricing";
import { catalogOptions, useCatalog } from "@/lib/catalog";
import { previewCoupon } from "@/lib/orders.functions";
import { confirmOnlinePayment, saveOrder, startOnlinePayment } from "@/lib/orders.functions";
import logo from "@/assets/logo.jpg.asset.json";
import { InstallAppButton } from "@/components/InstallAppButton";
import { normalizeIndianPhone } from '@/lib/customer-phone';
import { Button } from "@/components/ui/button";
import { VegMark } from "@/components/HomepageAdditions";
import { DeliveryAreaFields, type DeliveryArea } from '@/components/DeliveryAreaFields';
import { DeliverySchema } from '@/lib/delivery';

export const Route = createFileRoute("/order")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Your order — Better Bites" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Review your Better Bites order, add extras and place it for delivery in Solan." },
      { property: "og:title", content: "Your order — Better Bites" },
      { property: "og:description", content: "Review your Better Bites order and place it for delivery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrderPage,
});

const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };
const card = { background: "rgb(255,255,255)", border: "1px solid rgb(236,227,211)", borderRadius: 24, padding: 24 } as const;
const input = { width: "100%", boxSizing: "border-box", fontFamily: "inherit", fontSize: 16, padding: "12px 14px", borderRadius: 12, border: "1px solid rgb(214,203,184)", background: "rgb(255,255,255)", color: "rgb(23,48,31)" } as const;

function OrderPage() {
  const save = useMutation({ mutationFn: useServerFn(saveOrder) });
  const open = useKitchenOpen();
  const [orderId, setOrderId] = useState('');
  const [copyUrl, setCopyUrl] = useState('');
  const [whatsappOrder, setWhatsappOrder] = useState(false);
  const { lines, setQty, add, total, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>({ city: 'Solan', state: 'Himachal Pradesh', postalCode: '' });
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [placed, setPlaced] = useState<number | null>(null);
  const [method, setMethod] = useState<"online" | "cod">("online");
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [onlineAttempt, setOnlineAttempt] = useState<{ order: Awaited<ReturnType<typeof startOnlinePayment>>; signature: string } | null>(null);
  const [paidOnline, setPaidOnline] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<Parameters<typeof calculatePricing>[2]>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const { addons: ADDONS, serviceCharge } = useCatalog();

  useEffect(() => { const saved = readRepeatOrder(); if (saved) { setName(saved.name); setPhone(saved.phone); setAddress(saved.address); setDeliveryArea({ city: saved.city, state: saved.state, postalCode: saved.postalCode }); } }, []);
  const items = lines.filter((l) => l.kind === "item");
  const addons = lines.filter((l) => l.kind === "addon");
  let sum = calculatePricing(total, serviceCharge);
  try { sum = calculatePricing(total, serviceCharge, coupon); } catch {}

  async function placeOrder(viaWhatsApp = false, payOnDelivery = false, retryOnline = false) {
    const normalizedPhone = normalizeIndianPhone(phone);
    if (!name.trim() || !normalizedPhone || !address.trim()) {
      setError("Please fill in your name, a valid 10-digit Indian mobile number and delivery address.");
      return;
    }
    setError("");
    const delivery = DeliverySchema.safeParse({ address, ...deliveryArea });
    if (!delivery.success) {
      setError(delivery.error.issues[0]?.message ?? 'Please check your delivery address.');
      return;
    }
    let chatTab: Window | null = null;
    if (viaWhatsApp) { try { chatTab = window.open("about:blank", "_blank"); if (chatTab) chatTab.opener = null; } catch {} }
    setPaying(true);
    try {
      let confirmedTotal = sum.total;
      let savedId = ""; let savedPricing = sum; let savedLines = lines;
      const details = { name: name.trim(), phone: normalizedPhone, ...delivery.data, note: note.trim() };
      const payload = { ...details, couponCode: coupon?.code, whatsapp: viaWhatsApp, items: lines.map((l) => ({ name: l.name, option: l.option, qty: l.qty, price: l.price })) };
      if ((method === "online" || retryOnline) && !viaWhatsApp && !payOnDelivery) {
        const signature = JSON.stringify(payload);
        const o = onlineAttempt?.signature === signature ? onlineAttempt.order : await startOnlinePayment({ data: { ...payload, ...(onlineAttempt ? { abandonedPayment: { orderId: onlineAttempt.order.orderId, razorpayOrderId: onlineAttempt.order.rzpOrderId } } : {}) } });
        setOnlineAttempt({ order: o, signature });
        confirmedTotal = o.total; savedId = o.orderId; savedPricing = o.pricing; savedLines = lines.map((line, index) => ({ ...line, price: o.items[index]?.price ?? line.price, name: o.items[index]?.name ?? line.name }));
        await loadRazorpay();
        await new Promise<void>((resolve, reject) => {
          const rzp = new (window as unknown as { Razorpay: new (o: object) => { open: () => void; close: () => void; on: (event: string, handler: () => void) => void } }).Razorpay({
            key: o.keyId, order_id: o.rzpOrderId, amount: o.amount, currency: "INR", name: "Better Bites", description: "Healthy meal order",
            prefill: { name: details.name, contact: details.phone }, theme: { color: "#1f5a35" },
            handler: async () => {
              try { const v = await confirmOnlinePayment({ data: { orderId: o.orderId, razorpayOrderId: o.rzpOrderId } });
              v.ok ? resolve() : reject(new Error("We couldn't verify your payment. Try again to check it before paying on delivery.")); } catch (error) { reject(error); }
            },
            modal: {
              ondismiss: async () => {
                // A UPI payment can finish after the window closes, so check before calling it cancelled.
                const v = await confirmOnlinePayment({ data: { orderId: o.orderId, razorpayOrderId: o.rzpOrderId } }).catch(() => ({ ok: false }));
                v.ok ? resolve() : reject(new Error("Payment cancelled. You can try again or choose cash/UPI on delivery."));
              },
            },
          });
          rzp.on("payment.failed", () => { rzp.close(); reject(new Error("Online payment failed. You can try again or pay on delivery.")); });
          rzp.open();
        });
        setPaidOnline(true);
      } else {
        const r = await save.mutateAsync({ data: { ...payload, ...(onlineAttempt ? { abandonedPayment: { orderId: onlineAttempt.order.orderId, razorpayOrderId: onlineAttempt.order.rzpOrderId } } : {}) } });
        if (!r.ok) throw new Error("Couldn't place your order. Please try again.");
        confirmedTotal = r.total; savedId = r.id; savedPricing = r.pricing; savedLines = lines.map((line, index) => ({ ...line, price: r.items[index]?.price ?? line.price, name: r.items[index]?.name ?? line.name }));
        setPaidOnline(false);
      }
      const url = whatsappLink(buildWhatsAppOrder(savedLines, { ...savedPricing, total: confirmedTotal }, { ...details, address: formatDeliveryAddress(delivery.data), reference: savedId }));
      setOrderId(savedId); setCopyUrl(url); setWhatsappOrder(viaWhatsApp);
      saveRepeatOrder({ lines: savedLines, name: details.name, phone: details.phone, address: delivery.data.address, ...deliveryArea });
      setPlaced(confirmedTotal);
      clear();
      setPaymentFailed(false);
      if (chatTab) { try { chatTab.location.replace(url); } catch { chatTab.close(); } }
    } catch (e) {
      if (chatTab) { try { chatTab.close(); } catch {} }
      if ((method === "online" || retryOnline) && !viaWhatsApp && !payOnDelivery) setPaymentFailed(true);
      setError(e instanceof Error ? e.message : "Couldn't place your order. Please try again.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="bb-order-page" style={{ minHeight: "100vh", background: "rgb(251,247,239)", color: "rgb(23,48,31)", fontFamily: '"DM Sans", system-ui, sans-serif' }}>
      <header className="bb-page-header" style={{ maxWidth: 1080, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
          <img src={logo.url} alt="Better Bites logo" width={56} height={56} style={{ borderRadius: 999 }} />
          <span className="bb-brand-name">Better Bites</span>
        </Link>
        <Link to="/" hash="menu" style={{ fontWeight: 600, color: "rgb(31,90,53)" }}>← Back to menu</Link>
      </header>

      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "16px 24px 80px" }}>
        <h1 style={{ ...display, fontWeight: 800, fontSize: "clamp(32px,4vw,48px)", margin: "0 0 24px" }}>Your order</h1>

        {open === false && <p role="status" className="bb-kitchen-notice">The kitchen is closed. Your order will be prepared after it opens at 7:30 AM.</p>}
        {placed !== null ? (
          <div style={{ ...card, textAlign: "center" }}>
            <h2 style={{ ...display, fontSize: 28, margin: "0 0 8px" }}>Thank you! Your order is placed.</h2>
            <p><strong>Order reference: {orderReference(orderId)}</strong></p>
            <a className="bb-whatsapp-send" href={copyUrl} target="_blank" rel="noopener noreferrer">{whatsappOrder ? 'Send order on WhatsApp' : 'Send a copy on WhatsApp'}</a>
            {whatsappOrder && <p>Your order is saved. If WhatsApp did not open, use the link above and press send.</p>}
            <p style={{ fontSize: 18, margin: "0 0 16px" }}>{paidOnline ? `Payment of ₹${placed} received. We'll call you if we need anything.` : `Please keep ₹${placed} ready — pay by cash or UPI on delivery. We'll call you if we need anything.`}</p>
            <p style={{ fontSize: 13, color: "rgb(90,99,87)", margin: "0 0 16px" }}>FSSAI Regd. No. 20926011001401<br />GSTIN 02CPGPP0841F1ZA</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <Link to="/my-orders" style={{ display: "inline-flex", padding: "12px 22px", borderRadius: 999, background: "rgb(31,90,53)", color: "rgb(255,255,255)", textDecoration: "none", fontWeight: 600 }}>Get order updates</Link>
              <Link to="/" style={{ display: "inline-flex", padding: "12px 22px", borderRadius: 999, border: '1px solid rgb(31,90,53)', color: "rgb(31,90,53)", textDecoration: "none", fontWeight: 600 }}>Back to home</Link>
            </div>
          </div>
        ) : lines.length === 0 ? (
          <div style={{ ...card, textAlign: "center" }}>
            <p style={{ fontSize: 18, margin: "0 0 16px" }}>Your order is empty.</p>
            <Link to="/" hash="menu" style={{ display: "inline-flex", padding: "12px 22px", borderRadius: 999, background: "rgb(31,90,53)", color: "rgb(255,255,255)", textDecoration: "none", fontWeight: 600 }}>Browse the menu</Link>
          </div>
        ) : (
          <div className="bb-order-layout" style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
            <div className="bb-order-main" style={{ flex: "2 1 520px", display: "flex", flexDirection: "column", gap: 24 }}>
              <section style={card}>
                <h2 style={{ ...display, fontSize: 22, margin: "0 0 12px" }}>Items</h2>
                {items.length === 0 && <p style={{ color: "rgb(90,99,87)" }}>No dishes yet — add one from the menu.</p>}
                {[...items, ...addons].map((l) => (
                  <div key={l.key} className="bb-order-line" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 0", borderTop: "1px solid rgb(241,232,216)" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600 }}><VegMark />{l.name}{l.option ? ` · ${l.option}` : ""}</div>
                      <div style={{ fontSize: 14, color: "rgb(90,99,87)" }}>{l.kind === "addon" ? "Add-on · " : ""}₹{l.price} each</div>
                    </div>
                    <div className="bb-order-quantity" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Button type="button" aria-label={`Remove one ${l.name}`} onClick={() => setQty(l.key, l.qty - 1)} style={qtyBtn}>−</Button>
                      <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>{l.qty}</span>
                      <Button type="button" aria-label={`Add one ${l.name}`} onClick={() => setQty(l.key, l.qty + 1)} style={qtyBtn}>+</Button>
                      <span style={{ minWidth: 60, textAlign: "right", fontWeight: 700 }}>₹{l.price * l.qty}</span>
                    </div>
                  </div>
                ))}
              </section>

              <section style={card}>
                <h2 style={{ ...display, fontSize: 22, margin: "0 0 12px" }}>Add extras</h2>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {ADDONS.map((a) => (
                    <Button key={a.id} type="button" onClick={() => add({ id: a.id, name: a.name, price: a.price, kind: "addon" })}
                      style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600, padding: "8px 14px", borderRadius: 999, border: "1px solid rgb(31,90,53)", background: "rgb(230,239,227)", color: "rgb(23,48,31)" }}>
                      + <VegMark />{a.name} ₹{a.price}
                    </Button>
                  ))}
                </div>
              </section>

              <section id="delivery-details" style={card}>
                <h2 style={{ ...display, fontSize: 22, margin: "0 0 12px" }}>Delivery details</h2>
                <div style={{ display: "grid", gap: 12 }}>
                  <label>Name<input style={input} autoComplete="name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
                  <label>Mobile number<input style={input} type="tel" autoComplete="tel" value={phone} maxLength={16} inputMode="tel" placeholder="98765 43210" onChange={(e) => setPhone(e.target.value)} /></label>
                  <label>Address<textarea style={{ ...input, minHeight: 80 }} autoComplete="street-address" value={address} maxLength={300} onChange={(e) => setAddress(e.target.value)} /></label>
                  <DeliveryAreaFields value={deliveryArea} onChange={setDeliveryArea} />
                  <Button variant="ghost" onClick={() => { forgetRepeatOrder(); setName(''); setPhone(''); setAddress(''); }}>Forget my details on this device</Button>
                  <label>Cooking request (optional)<input style={input} value={note} maxLength={200} placeholder="e.g. less honey" onChange={(e) => setNote(e.target.value)} /></label>
                </div>
              </section>
            </div>

            <aside className="bb-order-summary" style={{ ...card, flex: "1 1 280px", position: "sticky", top: 24 }}>
              <h2 style={{ ...display, fontSize: 22, margin: "0 0 12px" }}>Summary</h2>
              <div style={{ display: "grid", gap: 7, marginBottom: 12 }}>
                {lines.map((l) => (
                  <div key={l.key} style={{ fontSize: 14 }}><VegMark />{l.name}{l.option ? ` · ${l.option}` : ""} × {l.qty}</div>
                ))}
              </div>
              <div style={row}><span>Subtotal</span><span>₹{total}</span></div>
              {sum.discount > 0 && <div style={row}><span>{sum.coupon_code ? `Discount (${sum.coupon_code})` : offerLabel()}</span><span>−₹{sum.discount}</span></div>}
              {sum.service_charge > 0 && <div style={row}><span>Service charge</span><span>₹{sum.service_charge}</span></div>}
              <div style={row}><span>CGST @ 2.5%</span><span>₹{sum.cgst}</span></div>
              <div style={row}><span>SGST @ 2.5%</span><span>₹{sum.sgst}</span></div>
              <div style={{ ...row, fontWeight: 700, fontSize: 20, borderTop: "1px solid rgb(241,232,216)", paddingTop: 12, marginTop: 8 }}><span>Total</span><span>₹{sum.total}</span></div>
              <p className="bb-offer-progress">{sum.coupon_code ? `Coupon applied, you save ₹${sum.discount}` : offerProgress(total)}</p>
              <form onSubmit={async (e) => { e.preventDefault(); setCouponMessage(""); try { const c = await previewCoupon({ data: { code: couponInput, subtotal: total } }); setCoupon(c); setCouponMessage(`${c.code} applied.`); } catch (err) { setCoupon(null); setCouponMessage(err instanceof Error ? err.message : "Coupon unavailable."); } }} style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input aria-label="Coupon code" style={input} value={couponInput} maxLength={40} placeholder="Coupon code" onChange={(e) => setCouponInput(e.target.value.toUpperCase())} />
                <Button type="submit" style={{ ...qtyBtn, width: "auto", borderRadius: 12, padding: "0 14px", fontSize: 15 }}>Apply</Button>
              </form>
              {couponMessage && <p role="status" style={{ fontSize: 13, margin: "6px 0 0" }}>{couponMessage}</p>}
              <fieldset style={{ border: 0, padding: 0, margin: "12px 0 0", display: "grid", gap: 8 }}>
                <legend style={{ fontWeight: 600, marginBottom: 6 }}>Payment</legend>
                <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="radio" name="pay" checked={method === "online"} onChange={() => setMethod("online")} /> Pay online now (UPI, card, net banking)</label>
                <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="radio" name="pay" checked={method === "cod"} onChange={() => setMethod("cod")} /> Cash or UPI on delivery</label>
              </fieldset>
              {paymentFailed && <div className="bb-payment-recovery" role="alert"><strong>Online payment not completed</strong><p>Your cart and delivery details are kept. We will check the earlier payment before placing a replacement.</p><Button disabled={paying} onClick={() => void placeOrder(false, false, true)}>Try payment again</Button><Button variant="outline" disabled={paying} onClick={() => void placeOrder(false, true)}>Pay on delivery instead</Button></div>}
              {error && <p role="alert" style={{ color: "rgb(180,40,30)", fontSize: 14 }}>{error}</p>}
              <Button type="button" onClick={() => void placeOrder()} disabled={items.length === 0 || paying}
                style={{ marginTop: 16, width: "100%", cursor: items.length ? "pointer" : "not-allowed", opacity: items.length ? 1 : 0.5, fontFamily: "inherit", fontSize: 17, fontWeight: 600, padding: "14px 20px", borderRadius: 999, border: 0, background: "rgb(31,90,53)", color: "rgb(255,255,255)" }}>
                {paying ? "Please wait…" : method === "online" ? `Pay ₹${sum.total}` : `Place order · ₹${sum.total}`}
              </Button>
              <Button variant="outline" className="bb-whatsapp-checkout" disabled={items.length === 0 || paying} onClick={() => void placeOrder(true)}>Order on WhatsApp · pay on delivery</Button>
              <p style={{ fontSize: 13, color: "rgb(90,99,87)", marginTop: 10 }}>{method === "online" ? "Secure payment by Razorpay." : "Pay by cash or UPI when your order arrives."}</p>
              <p style={{ fontSize: 12, color: "rgb(90,99,87)", marginTop: 10 }}>FSSAI Regd. No. 20926011001401<br />GSTIN 02CPGPP0841F1ZA</p>
              <Button type="button" onClick={clear} style={{ marginTop: 4, background: "none", border: 0, color: "rgb(90,99,87)", textDecoration: "underline", cursor: "pointer", fontFamily: "inherit" }}>Clear order</Button>
            </aside>
          </div>
        )}
      </main>
      {lines.length > 0 && placed === null && <div className="bb-order-cart"><div><span>{lines.reduce((count, line) => count + line.qty, 0)} items</span><strong>₹{sum.total}</strong></div><Button onClick={() => { document.getElementById('delivery-details')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }}>Checkout</Button></div>}
      <footer style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px 36px", fontSize: 13, color: "rgb(90,99,87)" }}>
        <div>© 2026 Better Bites. All rights reserved.</div>
        <div>FSSAI Regd. No. 20926011001401 · GSTIN 02CPGPP0841F1ZA</div>
        <InstallAppButton />
      </footer>
    </div>
  );
}

const qtyBtn = { cursor: "pointer", width: 44, height: 44, borderRadius: 999, border: "1px solid rgb(214,203,184)", background: "rgb(251,247,239)", fontSize: 18, fontFamily: "inherit", color: "rgb(23,48,31)" } as const;
const row = { display: "flex", justifyContent: "space-between", padding: "4px 0" } as const;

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
