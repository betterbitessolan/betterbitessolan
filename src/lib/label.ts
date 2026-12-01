import { gstBreakdown } from "./gst";

const QUOTES = [
  "Let food be thy medicine and medicine be thy food. — Hippocrates",
  "Eat well, live well, be well.",
  "Take care of your body. It's the only place you have to live. — Jim Rohn",
  "Every bite is a chance to nourish yourself.",
  "Good food is good mood.",
];

type LabelOrder = {
  id: string;
  created_at: string;
  customer_name: string;
  phone: string;
  address: string;
  note: string;
  total: number;
  items: unknown;
  discount?: number;
  service_charge?: number;
  cgst?: number | null;
  sgst?: number | null;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export function printLabel(o: LabelOrder, logoUrl: string) {
  const items = (o.items as { name: string; option?: string; qty: number; price: number }[]) ?? [];
  const quote = QUOTES[parseInt(o.id.slice(0, 2), 16) % QUOTES.length] ?? 'Eat well, live well, be well.';
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const fallbackTax = gstBreakdown(subtotal - (o.discount ?? 0) + (o.service_charge ?? 0));
  const cgst = o.cgst ?? fallbackTax.cgst;
  const sgst = o.sgst ?? fallbackTax.sgst;
  const rows = items
    .map((i) => `<tr><td>${i.qty}×</td><td>${esc(i.name)}${i.option ? ` (${esc(i.option)})` : ""}</td><td style="text-align:right">₹${i.qty * i.price}</td></tr>`)
    .join("");
  const html = `<!doctype html><html><head><title>Label — ${esc(o.customer_name)}</title><style>
  @page{size:100mm 150mm;margin:0}body{margin:0;font-family:"DM Sans",system-ui,sans-serif;color:#17301f}
  .l{width:100mm;min-height:150mm;box-sizing:border-box;padding:7mm;border:2px dashed #1f5a35}
  .h{display:flex;align-items:center;gap:10px;border-bottom:2px solid #1f5a35;padding-bottom:8px}
  .h img{width:52px;height:52px;border-radius:50%}.h b{font-size:22px;display:block}.h small{font-size:11px}
  h3{margin:10px 0 4px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#5a6357}
  p{margin:0;font-size:13px}table{width:100%;font-size:12px;border-collapse:collapse}td{padding:2px 0;vertical-align:top}
  .t{border-top:1px solid #ccc;font-weight:700;font-size:14px}.th{margin-top:12px;font-size:13px;font-weight:600}
  .q{margin-top:8px;font-size:11px;font-style:italic;background:#e6efe3;padding:8px;border-radius:8px}
  </style></head><body><div class="l">
  <div class="h"><img src="${logoUrl}" alt=""><div><b>Better Bites</b><small>Goodness in Every Bite · Solan · +91 98162 14926</small></div></div>
  <h3>Deliver to</h3><p><b>${esc(o.customer_name)}</b> · ${esc(o.phone)}</p><p>${esc(o.address)}</p>
  <h3>Order #${o.id.slice(0, 8).toUpperCase()} · ${new Date(o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</h3>
  <table>${rows}<tr><td></td><td>Subtotal</td><td style="text-align:right">₹${subtotal}</td></tr>${o.discount ? `<tr><td></td><td>Discount</td><td style="text-align:right">−₹${o.discount}</td></tr>` : ''}${o.service_charge ? `<tr><td></td><td>Service charge</td><td style="text-align:right">₹${o.service_charge}</td></tr>` : ''}<tr><td></td><td>CGST @ 2.5%</td><td style="text-align:right">₹${cgst}</td></tr><tr><td></td><td>SGST @ 2.5%</td><td style="text-align:right">₹${sgst}</td></tr><tr class="t"><td></td><td>Total</td><td style="text-align:right">₹${o.total}</td></tr></table>
  ${o.note ? `<p style="font-size:12px;margin-top:4px">Note: ${esc(o.note)}</p>` : ""}
  <p style="font-size:11px;margin-top:8px">FSSAI Regd. No. 20926011001401<br>GSTIN 02CPGPP0841F1ZA</p>
  <p class="th">Thank you for choosing Better Bites! 💚 Follow us @betterbites_solan</p>
  <div class="q">“${esc(quote)}”</div>
  </div><script>window.onload=()=>window.print()</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html);
  w.document.close();
}
