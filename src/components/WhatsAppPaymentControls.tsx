import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Button } from './ui/button';
import { entryPaymentAction } from '@/lib/whatsapp-entry.functions';
import { entryMessage, type MessageOrder } from '@/lib/whatsapp-entry';
import { whatsappLink } from '@/lib/whatsapp-order';
export function WhatsAppPaymentControls({ order }: { order: MessageOrder & { phone: string; payment_link_id: string | null; order_status: string } }) {
  const act = useServerFn(entryPaymentAction), qc = useQueryClient(); const [notice, setNotice] = useState('');
  const mutation = useMutation({ mutationFn: act, onSuccess: async r => { setNotice(r.notice); await Promise.all([qc.invalidateQueries({ queryKey: ['panel-orders'] }), qc.invalidateQueries({ queryKey: ['admin-dashboard'] })]); }, onError: e => setNotice(e instanceof Error ? e.message : 'Could not update payment.') });
  const unpaid = order.payment_status !== 'paid', cancelled = order.order_status === 'cancelled';
  return <div className="mt-4 rounded-md border bg-muted/40 p-3"><p className="mb-3 font-semibold">{unpaid ? cancelled ? 'Order cancelled' : 'Waiting for payment' : 'Paid online'}</p><div className="flex flex-wrap gap-2">{order.payment_link_url && !cancelled && <><Button variant="outline" asChild><a href={whatsappLink(entryMessage(order), order.phone)} target="_blank" rel="noopener noreferrer">Send link again</a></Button><Button variant="outline" onClick={() => void navigator.clipboard.writeText(order.payment_link_url!).then(() => setNotice('Link copied.'), () => setNotice('Copy blocked. Use the link below.'))}>Copy link</Button></>}{unpaid && !cancelled && <>{!order.payment_link_id ? <Button disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { id: order.id, action: 'retry' } })}>Try link again</Button> : <Button disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { id: order.id, action: 'check' } })}>Check payment</Button>}<Button variant="outline" disabled={mutation.isPending} onClick={() => { if (window.confirm('Cancel the unpaid link and collect payment by cash or UPI instead?')) mutation.mutate({ data: { id: order.id, action: 'cod' } }); }}>Change to pay on delivery</Button></>}</div>{order.payment_link_url && <a className="mt-3 block break-all text-sm underline" href={order.payment_link_url} target="_blank" rel="noopener noreferrer">{order.payment_link_url}</a>}{notice && <p role="status" className="mt-3 text-sm">{notice}</p>}</div>;
}
