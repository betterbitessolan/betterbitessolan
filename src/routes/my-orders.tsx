import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Check, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { CustomerPhoneAuth, useCustomerSession } from '@/components/CustomerPhoneAuth';
import { listCustomerOrders } from '@/lib/orders.functions';
import { Button } from '@/components/ui/button';
import logo from '@/assets/logo.jpg.asset.json';
import wordmark from '@/assets/logo-wordmark.png.asset.json';

export const Route = createFileRoute('/my-orders')({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: 'My Orders — Better Bites Solan' },
    { name: 'description', content: 'Privately track your Better Bites orders from confirmation through preparation, delivery and completion.' },
    { property: 'og:title', content: 'My Orders — Better Bites' },
    { property: 'og:description', content: 'Secure mobile verification and private Better Bites order tracking.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: CustomerOrdersPage,
});

const steps = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'out_for_delivery', label: 'Out to Delivery' },
  { value: 'delivered', label: 'Delivered' },
] as const;

type CustomerOrder = Awaited<ReturnType<typeof listCustomerOrders>>['orders'][number];

function CustomerOrdersPage() {
  const { customer, loading, setCustomer } = useCustomerSession();
  const fetchOrders = useServerFn(listCustomerOrders);
  const queryClient = useQueryClient();
  const orders = useQuery({
    queryKey: ['customer-orders', customer?.id],
    queryFn: () => fetchOrders(),
    enabled: Boolean(customer),
    refetchInterval: 15000,
    refetchIntervalInBackground: true,
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setCustomer(null);
  }

  return <main className="min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
      <Link to="/" className="flex items-center gap-3" aria-label="Better Bites home">
        <img src={logo.url} alt="" width={48} height={48} className="rounded-full" />
        <img src={wordmark.url} alt="Better Bites" width={640} height={299} className="h-auto w-36" />
      </Link>
      <Link to="/order" className="font-medium text-primary">Order food</Link>
    </header>
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <h1 className="text-3xl font-semibold">My orders</h1>
      <p className="mt-2 text-muted-foreground">Track each order from our kitchen to your door.</p>
      {loading ? <p className="mt-8">Checking your sign-in…</p> : !customer ? <div className="mt-8"><CustomerPhoneAuth onVerified={setCustomer} /></div> : <>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border bg-card p-4">
          <div><p className="text-sm text-muted-foreground">Signed in with</p><p className="font-medium">{customer.phone}</p></div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" aria-label="Refresh my orders" disabled={orders.isFetching} onClick={() => void orders.refetch()}><RefreshCw /></Button>
            <Button variant="outline" onClick={() => void signOut()}>Sign out</Button>
          </div>
        </div>
        {orders.isPending ? <p className="mt-8">Loading your orders…</p> : orders.error ? <p role="alert" className="mt-8 text-destructive">Your orders could not load. Please refresh and try again.</p> : <div className="mt-6 grid gap-5">
          {orders.data.orders.map(order => <CustomerOrderCard key={order.id} order={order} />)}
          {orders.data.orders.length === 0 && <div className="rounded-md border bg-card p-8 text-center"><p>No orders are linked to this mobile number yet.</p><Button asChild className="mt-4"><Link to="/order">Place your first order</Link></Button></div>}
        </div>}
      </>}
    </div>
  </main>;
}

function CustomerOrderCard({ order }: { order: CustomerOrder }) {
  const items = (order.items as { name: string; option?: string; addons?: string[]; qty: number }[]) ?? [];
  const currentStep = steps.findIndex(step => step.value === order.order_status);
  const cancelled = order.order_status === 'cancelled';
  return <article className="rounded-lg border bg-card p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-semibold">Order placed {new Date(order.created_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })}</h2><p className="mt-1 text-sm text-muted-foreground">{new Date(order.created_at).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })}</p></div>
      <p className="text-lg font-semibold">₹{order.total}</p>
    </div>
    <p className="mt-3 text-sm text-muted-foreground">{items.map(item => `${item.qty}× ${item.name}${item.option ? ` (${item.option})` : ''}${item.addons?.length ? ` · ${item.addons.join(', ')}` : ''}`).join(', ')}</p>
    {cancelled ? <div role="status" className="mt-5 rounded-md border border-destructive p-4"><p className="font-medium text-destructive">Order cancelled</p>{order.refund_needed && <p className="mt-1 text-sm">Your refund is being reviewed. Please contact us on WhatsApp if you need help.</p>}</div> : <>
      {order.order_status === 'pending' && <p role="status" className="mt-5 rounded-md bg-muted p-3 text-sm">Order received. Waiting for kitchen confirmation.</p>}
      <ol className="mt-6 grid gap-0">
      {steps.map((step, index) => {
        const complete = currentStep >= index;
        const current = currentStep === index;
        return <li key={step.value} className="relative flex gap-3 pb-5 last:pb-0">
          {index < steps.length - 1 && <span aria-hidden="true" className={`absolute left-[11px] top-6 h-full w-0.5 ${complete && currentStep > index ? 'bg-primary' : 'bg-muted'}`} />}
          <span aria-hidden="true" className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border ${complete ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground'}`}>{complete ? <Check className="size-4" /> : <span className="size-2 rounded-full bg-current" />}</span>
          <div><p className={`text-sm font-medium ${current ? 'text-primary' : ''}`}>{step.label}</p>{current && <p role="status" className="text-sm text-muted-foreground">Current update</p>}</div>
        </li>;
      })}
      </ol>
    </>}
    <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{order.payment_status === 'paid' ? 'Paid online' : order.payment_method === 'online' ? 'Online payment not completed' : 'Cash/UPI on delivery'}</p>
  </article>;
}
