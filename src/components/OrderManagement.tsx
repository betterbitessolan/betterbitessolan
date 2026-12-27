import { NewWhatsAppOrder } from './NewWhatsAppOrder';
import { WhatsAppPaymentControls } from './WhatsAppPaymentControls';
import type { MessageOrder } from '@/lib/whatsapp-entry';
import { isKitchenOrder, isUnfinishedOnlineOrder } from '@/lib/kitchen-orders';
import { customerStatusMessage, orderReference, riderMessage, whatsappLink } from '@/lib/whatsapp-order';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { RefreshCw, Printer, Check, RotateCcw, Trash2 } from 'lucide-react';
import { confirmOrder, deleteOrder, listOrders, recheckOrder, retryMobileOrderSync, updateOrderStatus } from '@/lib/orders.functions';
import { APP_ORDER_STATUSES, ORDER_STATUS_LABELS, type AppOrderStatus, type OrderStatus } from '@/lib/mobile-orders';
import { printLabel } from '@/lib/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import logo from '@/assets/logo.jpg.asset.json';

type Order = Awaited<ReturnType<typeof listOrders>>['orders'][number];

export function OrderManagement() {
  const fetchOrders = useServerFn(listOrders);
  const orders = useQuery({ queryKey: ['panel-orders'], queryFn: () => fetchOrders(), refetchInterval: 15000, refetchIntervalInBackground: true });
  const [filter, setFilter] = useState<'all' | 'attention' | 'waiting'>('all');
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = useState('');
  const previousIds = useRef<Set<string> | null>(null);
  const clearHighlights = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rows = orders.data?.orders ?? [];
  const pending = rows.filter(o => isKitchenOrder(o) && o.needs_attention && !o.staff_confirmed);
  const waiting = rows.filter(o => o.source === 'whatsapp' && isUnfinishedOnlineOrder(o) && o.order_status !== 'cancelled');
  const shown = filter === 'all' ? rows : filter === 'waiting' ? waiting : pending;

  useEffect(() => {
    if (!orders.data) return;
    const current = new Set(orders.data.orders.filter(isKitchenOrder).map(order => order.id));
    if (previousIds.current) {
      const arrivals = [...current].filter(id => !previousIds.current?.has(id));
      if (arrivals.length) {
        setNewOrderIds(existing => new Set([...existing, ...arrivals]));
        setAnnouncement(`${arrivals.length} new order${arrivals.length === 1 ? '' : 's'} received.`);
        void playNewOrderSound();
        if (clearHighlights.current) clearTimeout(clearHighlights.current);
        clearHighlights.current = setTimeout(() => setNewOrderIds(new Set()), 12000);
      }
    }
    previousIds.current = current;
  }, [orders.data]);

  useEffect(() => () => {
    if (clearHighlights.current) clearTimeout(clearHighlights.current);
  }, []);

  return <section>
    <NewWhatsAppOrder />
    <p aria-live="polite" className="sr-only">{announcement}</p>
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All ({rows.length})</Button>
      <Button variant={filter === 'attention' ? 'default' : 'outline'} onClick={() => setFilter('attention')}>Needs attention ({pending.length})</Button>
      <Button variant={filter === 'waiting' ? 'default' : 'outline'} onClick={() => setFilter('waiting')}>Waiting for payment ({waiting.length})</Button>
      <Button variant="ghost" size="icon" aria-label="Refresh orders" title="Refresh orders" disabled={orders.isFetching} onClick={() => void orders.refetch()}><RefreshCw /></Button>
    </div>
    {orders.isPending ? <p>Loading orders…</p> : orders.error ? <p role="alert" className="text-destructive">Orders could not load. Please try refreshing.</p> : <div className="grid gap-4">{shown.map(o => <OrderCard key={o.id} order={o} isNew={newOrderIds.has(o.id)} />)}{shown.length === 0 && <p className="py-8 text-muted-foreground">No orders here right now.</p>}</div>}
  </section>;
}

function OrderCard({ order: o, isNew }: { order: Order; isNew: boolean }) {
  const qc = useQueryClient();
  const confirm = useServerFn(confirmOrder);
  const recheck = useServerFn(recheckOrder);
  const changeStatus = useServerFn(updateOrderStatus);
  const retrySync = useServerFn(retryMobileOrderSync);
  const removeOrder = useServerFn(deleteOrder);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const flagged = isKitchenOrder(o) && o.needs_attention && !o.staff_confirmed;
  const items = (o.items as { name: string; option?: string; addons?: string[]; qty: number }[]) ?? [];
  const isApp = o.source === 'mobile_app';
  const status = o.order_status as OrderStatus;

  async function run(action: () => Promise<unknown>) {
    setBusy(true); setError('');
    try {
      const result = await action();
      if (result && typeof result === 'object' && 'notice' in result && typeof result.notice === 'string') setError(result.notice);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['panel-orders'] }),
        qc.invalidateQueries({ queryKey: ['admin-dashboard'] }),
      ]);
    }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not update this order. Please try again.'); }
    finally { setBusy(false); }
  }

  return <article className={`rounded-md border p-5 ${flagged ? 'border-destructive' : isNew ? 'border-primary ring-2 ring-primary/20' : 'border-border'}`}>
    <div className="flex flex-wrap justify-between gap-3">
      <div className="min-w-0 break-words"><h2 className="text-lg font-semibold">{o.customer_name}</h2><p>{o.phone} · <a className="underline" href={whatsappLink(customerStatusMessage(o.id, status), o.phone)} target="_blank" rel="noopener noreferrer">WhatsApp customer</a></p><p className="font-semibold">Order reference: {orderReference(o.id)}</p><p className="text-sm text-muted-foreground">{new Date(o.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · ₹{o.total}{o.cgst !== null && o.sgst !== null ? ' incl. 5% GST' : ''}</p></div>
      <div className="flex flex-wrap items-start gap-2 text-sm">
        {o.source === 'whatsapp' && <span className="rounded-md bg-primary px-2 py-1 text-primary-foreground">WhatsApp</span>}
        {isApp && <span className="rounded-md bg-primary px-2 py-1 text-primary-foreground">App{o.app_order_number ? ` · ${o.app_order_number}` : ''}</span>}
        {isNew && <span className="rounded-md bg-primary px-2 py-1 text-primary-foreground">New</span>}
        <span className="rounded-md bg-muted px-2 py-1">{ORDER_STATUS_LABELS[status] ?? status}</span>
        <span className="rounded-md bg-muted px-2 py-1">{o.ai_status === 'pending' ? 'Checking…' : o.delivery_area ?? 'No area'}</span>
        <span className="rounded-md bg-muted px-2 py-1">{o.payment_method === 'online' ? o.payment_status === 'paid' ? 'Paid online' : o.source === 'whatsapp' ? 'Waiting for payment' : 'Online payment not completed' : isApp ? 'Cash on Delivery' : 'Cash/UPI on delivery'}</span>
        {o.refund_needed && <span className="rounded-md bg-destructive px-2 py-1 text-destructive-foreground">Refund needed</span>}
        {o.staff_confirmed ? <span className="rounded-md bg-muted px-2 py-1 text-primary">Confirmed</span> : flagged && <span className="rounded-md bg-muted px-2 py-1 text-destructive">Needs attention</span>}
      </div>
    </div>
    <p className="mt-3 break-words">{o.address}</p>
    {o.note && <p className="mt-1 text-sm">Note: {o.note}</p>}
    <p className="mt-2 text-sm text-muted-foreground">{items.map(i => `${i.qty}× ${i.name}${i.option ? ` (${i.option})` : ''}${i.addons?.length ? ` · Add-ons: ${i.addons.join(', ')}` : ''}`).join(', ')}</p>
    {o.source !== 'whatsapp' && o.ai_summary && <p className="mt-2 text-sm">{o.ai_summary}</p>}
    {o.ai_issues.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-destructive">{o.ai_issues.map(i => <li key={i}>{i}</li>)}</ul>}
    {o.staff_confirmed && o.staff_note && <p className="mt-2 text-sm">Staff note: {o.staff_note}</p>}
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 text-sm">Status
        <select aria-label={`Status for ${o.customer_name}`} className="min-h-9 rounded-md border bg-card px-2" value={o.order_status} disabled={busy} onChange={e => { const next = e.target.value as AppOrderStatus; void run(() => changeStatus({ data: { id: o.id, status: next } })); }}>
          <option value="pending" disabled>New</option>
          {APP_ORDER_STATUSES.map(value => <option key={value} value={value} disabled={isUnfinishedOnlineOrder(o) && value !== 'cancelled'}>{ORDER_STATUS_LABELS[value]}</option>)}
        </select>
      </label>
      <Button variant="outline" disabled={isUnfinishedOnlineOrder(o)} asChild><a aria-disabled={isUnfinishedOnlineOrder(o)} onClick={e => { if (isUnfinishedOnlineOrder(o)) e.preventDefault(); }} href={`https://wa.me/?text=${encodeURIComponent(riderMessage({ ...o, items }))}`} target="_blank" rel="noopener noreferrer">Share with rider</a></Button>
      <Button variant="outline" onClick={() => printLabel(o, new URL(logo.url, window.location.origin).href)}><Printer />Print label</Button>
      <Button variant="outline" className="text-destructive" disabled={busy} onClick={() => { if (window.confirm(`Permanently delete the order for ${o.customer_name}? Use this only for a false or test order. This cannot be undone.`)) void run(() => removeOrder({ data: { id: o.id } })); }}><Trash2 />Delete test order</Button>
    </div>
    {o.source === 'whatsapp' && o.payment_method === 'online' && <WhatsAppPaymentControls order={{ ...o, items: o.items as MessageOrder['items'] }} />}
    {isApp && o.app_sync_error && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-destructive p-3 text-sm text-destructive" role="alert"><span>{o.app_sync_error}</span><Button variant="outline" size="sm" disabled={busy || o.order_status === 'pending'} onClick={() => void run(() => retrySync({ data: { id: o.id } }))}><RotateCcw />Retry sync</Button></div>}
    {flagged && <div className="mt-3 flex flex-wrap gap-2"><Input aria-label={`Review note for ${o.customer_name}`} className="min-w-0 flex-[1_1_260px]" value={note} maxLength={300} onChange={e => setNote(e.target.value)} placeholder="Staff note" /><Button disabled={busy} onClick={() => void run(() => confirm({ data: { id: o.id, note } }))}><Check />Confirm order</Button><Button variant="outline" disabled={busy} onClick={() => void run(() => recheck({ data: { id: o.id } }))}><RefreshCw />Re-check</Button></div>}
    {error && <p role="alert" className="mt-2 text-destructive">{error}</p>}
  </article>;
}

async function playNewOrderSound() {
  try {
    const context = new AudioContext();
    if (context.state === 'suspended') await context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.setValueAtTime(880, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
    gain.gain.setValueAtTime(0.12, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.45);
    oscillator.addEventListener('ended', () => void context.close(), { once: true });
  } catch {
    // The visual new-order highlight still works when browser audio is unavailable.
  }
}
