import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { confirmOrder, listOrders, recheckOrder, staffLock, staffUnlock } from "@/lib/orders.functions";
import { printLabel } from "@/lib/label";
import logo from "@/assets/logo.jpg.asset.json";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "Staff orders — Better Bites" },
      { name: "description", content: "Better Bites staff order review." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Staff orders — Better Bites" },
      { property: "og:description", content: "Better Bites staff order review." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: () => listOrders(),
  component: StaffPage,
});

const page = { minHeight: "100vh", background: "rgb(251,247,239)", color: "rgb(23,48,31)", fontFamily: '"DM Sans", system-ui, sans-serif' } as const;
const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };
const card = { background: "rgb(255,255,255)", border: "1px solid rgb(236,227,211)", borderRadius: 20, padding: 20 } as const;
const btn = { cursor: "pointer", fontFamily: "inherit", fontSize: 15, fontWeight: 600, padding: "10px 18px", borderRadius: 999, border: 0, background: "rgb(31,90,53)", color: "rgb(255,255,255)" } as const;
const ghost = { ...btn, background: "rgb(230,239,227)", color: "rgb(23,48,31)" } as const;

function StaffPage() {
  const data = Route.useLoaderData();
  return <div style={page}>{data.staff ? <OrderList orders={data.orders} /> : <PinForm />}</div>;
}

function PinForm() {
  const router = useRouter();
  const unlock = useServerFn(staffUnlock);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await unlock({ data: { pin } });
        if (r.ok) router.invalidate();
        else setError(r.error);
      }}
      style={{ ...card, maxWidth: 360, margin: "15vh auto", display: "grid", gap: 12 }}
    >
      <h1 style={{ ...display, margin: 0, fontSize: 28 }}>Staff login</h1>
      <input aria-label="Staff PIN" type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)}
        style={{ fontSize: 18, padding: "12px 14px", borderRadius: 12, border: "1px solid rgb(214,203,184)" }} placeholder="Enter PIN" />
      {error && <p role="alert" style={{ color: "rgb(180,40,30)", margin: 0 }}>{error}</p>}
      <button type="submit" style={btn}>Open orders</button>
    </form>
  );
}

type Order = Awaited<ReturnType<typeof listOrders>>["orders"][number];

function OrderList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const lock = useServerFn(staffLock);
  const [filter, setFilter] = useState<"attention" | "all">("attention");
  const shown = filter === "attention" ? orders.filter((o) => o.needs_attention && !o.staff_confirmed) : orders;
  const pending = orders.filter((o) => o.needs_attention && !o.staff_confirmed).length;
  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ ...display, margin: 0, fontSize: 34 }}>Orders</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={filter === "attention" ? btn : ghost} onClick={() => setFilter("attention")}>Needs attention ({pending})</button>
          <button style={filter === "all" ? btn : ghost} onClick={() => setFilter("all")}>All ({orders.length})</button>
          <button style={ghost} onClick={async () => { await lock(); router.invalidate(); }}>Log out</button>
        </div>
      </div>
      <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
        {shown.length === 0 && <p style={card}>Nothing here right now.</p>}
        {shown.map((o) => <OrderCard key={o.id} o={o} />)}
      </div>
    </main>
  );
}

function OrderCard({ o }: { o: Order }) {
  const router = useRouter();
  const confirm = useServerFn(confirmOrder);
  const recheck = useServerFn(recheckOrder);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const items = (o.items as { name: string; option?: string; qty: number }[]) ?? [];
  const flagged = o.needs_attention && !o.staff_confirmed;
  const areaColor = o.delivery_area === "Solan" ? "rgb(31,90,53)" : "rgb(160,90,0)";
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    try { await fn(); await router.invalidate(); } finally { setBusy(false); }
  }
  return (
    <article style={{ ...card, borderColor: flagged ? "rgb(220,150,60)" : "rgb(236,227,211)", borderWidth: flagged ? 2 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <strong style={{ fontSize: 18 }}>{o.customer_name}</strong> · {o.phone}
          <div style={{ fontSize: 13, color: "rgb(90,99,87)" }}>{new Date(o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · ₹{o.total} incl. 5% GST</div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start", flexWrap: "wrap" }}>
          <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: "rgb(241,236,224)", color: areaColor }}>
            {o.ai_status === "pending" ? "Checking…" : o.delivery_area ?? "No area"}
          </span>
          <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: o.payment_status === "paid" ? "rgb(230,239,227)" : "rgb(241,236,224)" }}>
            {o.payment_method === "online" ? (o.payment_status === "paid" ? "Paid online" : "Online payment not completed") : "Cash/UPI on delivery"}
          </span>
          {o.staff_confirmed ? (
            <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: "rgb(230,239,227)" }}>Confirmed</span>
          ) : o.needs_attention ? (
            <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: "rgb(253,235,210)", color: "rgb(140,70,0)" }}>Needs attention</span>
          ) : null}
        </div>
      </div>
      <p style={{ margin: "10px 0 4px" }}>{o.address}</p>
      {o.note && <p style={{ margin: "0 0 4px", fontSize: 14 }}>Note: {o.note}</p>}
      <p style={{ margin: "0 0 8px", fontSize: 14, color: "rgb(90,99,87)" }}>{items.map((i) => `${i.qty}× ${i.name}${i.option ? ` (${i.option})` : ""}`).join(", ")}</p>
      {o.ai_summary && <p style={{ margin: "0 0 6px", fontSize: 14 }}><em>{o.ai_summary}</em></p>}
      {o.ai_issues.length > 0 && (
        <ul style={{ margin: "0 0 8px", paddingLeft: 20, color: "rgb(140,70,0)", fontSize: 14 }}>{o.ai_issues.map((i) => <li key={i}>{i}</li>)}</ul>
      )}
      {o.staff_confirmed && o.staff_note && <p style={{ fontSize: 14 }}>Staff note: {o.staff_note}</p>}
      <button style={{ ...ghost, marginTop: 8, marginRight: 8 }} onClick={() => printLabel(o, new URL(logo.url, window.location.origin).href)}>Print label</button>
      {flagged && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Called customer, flat 3B near temple"
            style={{ flex: "1 1 260px", padding: "10px 12px", borderRadius: 12, border: "1px solid rgb(214,203,184)", fontFamily: "inherit", fontSize: 15 }} />
          <button disabled={busy} style={btn} onClick={() => run(() => confirm({ data: { id: o.id, note } }))}>Confirm order</button>
          <button disabled={busy} style={ghost} onClick={() => run(() => recheck({ data: { id: o.id } }))}>Re-check</button>
        </div>
      )}
    </article>
  );
}
