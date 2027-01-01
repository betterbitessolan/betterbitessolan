import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { getCrm } from '@/lib/crm.functions';
import { crmDashboardDates } from '@/lib/crm-connections';
import { useServerFn } from '@tanstack/react-start';
import { IndianRupee, ReceiptText, RefreshCw, RotateCcw, WalletCards, XCircle } from 'lucide-react';
import { getAdminDashboard } from '@/lib/orders.functions';
import { DASHBOARD_RANGES, type DashboardRange } from '@/lib/admin-dashboard';
import { ORDER_STATUS_LABELS, type OrderStatus } from '@/lib/mobile-orders';
import { Button } from '@/components/ui/button';

const rangeLabels: Record<DashboardRange, string> = { today: 'Today', '7days': 'Last 7 days', '30days': 'Last 30 days' };
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function AdminDashboard() {
  const [range, setRange] = useState<DashboardRange>('today');
  const fetchDashboard = useServerFn(getAdminDashboard);
  const fetchCrm = useServerFn(getCrm);
  const dates = crmDashboardDates(range);
  const crm = useQuery({ queryKey: ['crm', 'dashboard', dates.from, dates.to], queryFn: () => fetchCrm({ data: dates }), refetchInterval: 30000 });
  const dashboard = useQuery({
    queryKey: ['admin-dashboard', range],
    queryFn: () => fetchDashboard({ data: { range } }),
    refetchInterval: 30000,
  });

  return <section aria-labelledby="dashboard-heading">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="dashboard-heading" className="text-xl font-semibold">Business dashboard</h2>
        <p className="text-sm text-muted-foreground">Live totals from saved orders. Revenue includes only payments marked paid.</p>
      </div>
      <Button variant="ghost" size="icon" aria-label="Refresh dashboard" title="Refresh dashboard" disabled={dashboard.isFetching || crm.isFetching} onClick={() => { void dashboard.refetch(); void crm.refetch(); }}><RefreshCw /></Button>
    </div>
    <div className="mb-6 flex flex-wrap gap-2" aria-label="Dashboard date range">
      {DASHBOARD_RANGES.map(value => <Button key={value} variant={range === value ? 'default' : 'outline'} onClick={() => setRange(value)}>{rangeLabels[value]}</Button>)}
    </div>
    <section aria-label="Kitchen CRM dashboard" className="mb-8 rounded-xl border p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h3 className="text-xl font-semibold">Kitchen CRM finances</h3><Link to="/admin" search={prev => ({ ...prev, section: 'crm', crmTab: 'Overview', crmFrom: dates.from, crmTo: dates.to, crmPage: 0 })} className="font-semibold text-primary underline">Open Kitchen CRM</Link></div>{crm.isPending ? <p>Loading CRM totals…</p> : crm.error ? <p role="alert">CRM totals could not load. Please refresh.</p> : <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[['CRM sales', crm.data.report.sales], ['CRM payout', crm.data.report.payout], ['CRM expenses & wastage', crm.data.report.expenses], ['CRM net profit', crm.data.report.contribution - crm.data.report.expenses]].map(([label, value]) => <article key={label} className="rounded-md bg-muted p-4"><h4 className="text-sm text-muted-foreground">{label}</h4><p className="mt-2 text-2xl font-semibold">{money.format(Number(value))}</p></article>)}</div><p className="mt-3 text-sm text-muted-foreground">{crm.data.report.orders} recorded CRM sales. These ledger totals are separate from order receipts below to avoid double counting. Profit includes saved food, packing, delivery and expenses; estimated costs produce estimated profit.</p><div className="mt-3 flex flex-wrap gap-4">{['Sales', 'Expenses', 'Menu & costing'].map(tab => <Link key={tab} to="/admin" search={prev => ({ ...prev, section: 'crm', crmTab: tab, crmFrom: dates.from, crmTo: dates.to, crmPage: 0, crmItem: undefined })} className="text-primary underline">{tab === 'Sales' ? 'Record CRM sales' : tab === 'Expenses' ? 'Record CRM expenses' : 'CRM menu & costing'}</Link>)}</div></>}</section>
    {dashboard.isPending ? <p>Loading dashboard…</p> : dashboard.error ? <p role="alert" className="text-destructive">Dashboard could not load. Please try refreshing.</p> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Metric title="Orders" icon={<ReceiptText />} value={String(dashboard.data.summary.orderCount)} detail={`${dashboard.data.summary.activeCount} currently active`} />
        <Metric title="Revenue marked paid" icon={<IndianRupee />} value={money.format(dashboard.data.summary.revenueReceived)} detail={`${dashboard.data.summary.paidCount} paid orders · ${money.format(dashboard.data.summary.averagePaidOrder)} average`} />
        <Metric title="Online payments pending" icon={<WalletCards />} value={String(dashboard.data.summary.pendingPaymentCount)} detail={`${money.format(dashboard.data.summary.pendingPaymentValue)} not yet received`} />
        <Metric title="Cash/UPI to collect" icon={<WalletCards />} value={money.format(dashboard.data.summary.cashToCollect)} detail="Unpaid delivery orders, excluding cancellations" />
        <Metric title="Cancellations" icon={<XCircle />} value={String(dashboard.data.summary.cancellationCount)} detail={`${money.format(dashboard.data.summary.cancellationValue)} cancelled order value`} />
        <Metric title="Refunds required" icon={<RotateCcw />} value={String(dashboard.data.summary.refundCount)} detail={`${money.format(dashboard.data.summary.refundValue)} to review and refund`} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border bg-card p-5">
          <h3 className="font-semibold">Kitchen progress</h3>
          <dl className="mt-4 grid gap-3">
            {(Object.keys(dashboard.data.summary.statusCounts) as OrderStatus[]).map(status => <div key={status} className="flex items-center justify-between gap-4 border-b pb-2 last:border-0">
              <dt className="text-muted-foreground">{ORDER_STATUS_LABELS[status]}</dt>
              <dd className="text-lg font-semibold">{dashboard.data.summary.statusCounts[status]}</dd>
            </div>)}
          </dl>
        </div>
        <div className="rounded-md border bg-card p-5">
          <h3 className="font-semibold">Revenue details</h3>
          <dl className="mt-4 grid gap-3">
            <Detail label="Discounts given" value={money.format(dashboard.data.summary.discountTotal)} />
            <Detail label="GST on paid orders" value={money.format(dashboard.data.summary.gstReceived)} />
            <Detail label="Paid order average" value={money.format(dashboard.data.summary.averagePaidOrder)} />
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">Cancelled paid orders remain in received revenue until their refund is completed. Use “Refunds required” to track the amount still to return.</p>
        </div>
      </div>
      {dashboard.data.truncated && <p className="mt-4 text-sm text-muted-foreground">This range has more than 1,000 orders; totals show the latest 1,000.</p>}
    </>}
  </section>;
}

function Metric({ title, value, detail, icon }: { title: string; value: string; detail: string; icon: ReactNode }) {
  return <article className="rounded-md border bg-card p-5">
    <div className="flex items-center justify-between gap-3 text-muted-foreground"><h3 className="text-sm font-medium">{title}</h3><span aria-hidden="true" className="[&>svg]:size-5">{icon}</span></div>
    <p className="mt-3 text-2xl font-semibold">{value}</p>
    <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
  </article>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b pb-2 last:border-0"><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{value}</dd></div>;
}
