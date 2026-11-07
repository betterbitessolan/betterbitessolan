import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { RefreshCw, Printer, Check } from 'lucide-react';
import { confirmOrder, listOrders, recheckOrder } from '@/lib/orders.functions';
import { printLabel } from '@/lib/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import logo from '@/assets/logo.jpg.asset.json';

type Order = Awaited<ReturnType<typeof listOrders>>['orders'][number];

export function OrderManagement() {
  const fetchOrders = useServerFn(listOrders);
  const orders = useQuery({ queryKey: ['panel-orders'], queryFn: () => fetchOrders() });
  const [filter, setFilter] = useState<'all' | 'attention'>('all');
  const rows = orders.data?.orders ?? [];
  const pending = rows.filter(o => o.needs_attention && !o.staff_confirmed);
  const shown = filter === 'all' ? rows : pending;
  return <section>
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All ({rows.length})</Button>
      <Button variant={filter === 'attention' ? 'default' : 'outline'} onClick={() => setFilter('attention')}>Needs attention ({pending.length})</Button>
      <Button variant="ghost" size="icon" aria-label="Refresh orders" title="Refresh orders" disabled={orders.isFetching} onClick={() => void orders.refetch()}><RefreshCw /></Button>
    </div>
    {orders.isPending ? <p>Loading orders…</p> : orders.error ? <p role="alert" className="text-destructive">Orders could not load. Please try refreshing.</p> : <div className="grid gap-4">{shown.map(o => <OrderCard key={o.id} order={o} />)}{shown.length === 0 && <p className="py-8 text-muted-foreground">No orders here right now.</p>}</div>}
  </section>;
}

function OrderCard({ order: o }: { order: Order }) {
  const qc = useQueryClient();
  const confirm = useServerFn(confirmOrder);
  const recheck = useServerFn(recheckOrder);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const flagged = o.needs_attention && !o.staff_confirmed;
  const items = (o.items as { name: string; option?: string; qty: number }[]) ?? [];
  async function run(action: () => Promise<unknown>) {
    setBusy(true); setError('');
    try { await action(); await qc.invalidateQueries({ queryKey: ['panel-orders'] }); }
    catch { setError('Could not update this order. Please try again.'); }
    finally { setBusy(false); }
  }
  return <article className={`rounded-md border p-5 ${flagged ? 'border-destructive' : 'border-border'}`}>
    <div className="flex flex-wrap justify-between gap-3">
      <div className="min-w-0 break-words"><h2 className="text-lg font-semibold">{o.customer_name}</h2><p>{o.phone}</p><p className="text-sm text-muted-foreground">{new Date(o.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · ₹{o.total} incl. 5% GST</p></div>
      <div className="flex flex-wrap items-start gap-2 text-sm">
        <span className="rounded-md bg-muted px-2 py-1">{o.ai_status === 'pending' ? 'Checking…' : o.delivery_area ?? 'No area'}</span>
        <span className="rounded-md bg-muted px-2 py-1">{o.payment_method === 'online' ? o.payment_status === 'paid' ? 'Paid online' : 'Online payment not completed' : 'Cash/UPI on delivery'}</span>
        {o.staff_confirmed ? <span className="rounded-md bg-muted px-2 py-1 text-primary">Confirmed</span> : flagged && <span className="rounded-md bg-muted px-2 py-1 text-destructive">Needs attention</span>}
      </div>
    </div>
    <p className="mt-3 break-words">{o.address}</p>
    {o.note && <p className="mt-1 text-sm">Note: {o.note}</p>}
    <p className="mt-2 text-sm text-muted-foreground">{items.map(i => `${i.qty}× ${i.name}${i.option ? ` (${i.option})` : ''}`).join(', ')}</p>
    {o.ai_summary && <p className="mt-2 text-sm">{o.ai_summary}</p>}
    {o.ai_issues.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-destructive">{o.ai_issues.map(i => <li key={i}>{i}</li>)}</ul>}
    {o.staff_confirmed && o.staff_note && <p className="mt-2 text-sm">Staff note: {o.staff_note}</p>}
    <Button className="mt-3" variant="outline" onClick={() => printLabel(o, new URL(logo.url, window.location.origin).href)}><Printer />Print label</Button>
    {flagged && <div className="mt-3 flex flex-wrap gap-2"><Input aria-label={`Review note for ${o.customer_name}`} className="min-w-0 flex-[1_1_260px]" value={note} maxLength={300} onChange={e => setNote(e.target.value)} placeholder="Staff note" /><Button disabled={busy} onClick={() => void run(() => confirm({ data: { id: o.id, note } }))}><Check />Confirm order</Button><Button variant="outline" disabled={busy} onClick={() => void run(() => recheck({ data: { id: o.id } }))}><RefreshCw />Re-check</Button></div>}
    {error && <p role="alert" className="mt-2 text-destructive">{error}</p>}
  </article>;
}