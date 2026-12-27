import { beforeEach, describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
const { request } = vi.hoisted(()=>({request:vi.fn()}));
vi.mock('@/lib/razorpay.server',()=>({razorpay:request}));
import { ensureEntryLink, checkEntryPayment, closeEntryLink } from '@/lib/whatsapp-orders.server';
import type { WhatsAppOrder } from '@/lib/whatsapp-orders.server';
function fakeDb(patch:Partial<WhatsAppOrder>={}) {
 const row={id:'a0000000-0000-4000-8000-000000000001',source:'whatsapp',customer_name:'Test',phone:'+919876543210',total:210,payment_method:'online',payment_status:'pending',order_status:'pending',payment_link_id:null,payment_link_url:null,ai_summary:null,...patch} as WhatsAppOrder;
 const writes:Record<string,unknown>[]=[];let deleted=false;
 const from=vi.fn(()=>{let change:Record<string,unknown>|null=null;let remove=false;const filters:[string,unknown][]=[];
 const chain={select:vi.fn().mockReturnThis(),eq:vi.fn((k:string,v:unknown)=>{filters.push([k,v]);return chain;}),neq:vi.fn().mockReturnThis(),is:vi.fn((k:string,v:unknown)=>{filters.push([k,v]);return chain;}),update:vi.fn((v:Record<string,unknown>)=>{change=v;return chain;}),delete:vi.fn(()=>{remove=true;return chain;}),single:vi.fn(async()=>({data:row,error:null})),then:(resolve:(v:unknown)=>void)=>{const matches=filters.every(([k,v])=>(row as unknown as Record<string,unknown>)[k]===v);if(matches&&change){Object.assign(row,change);writes.push(change);}if(matches&&remove)deleted=true;resolve({data:matches?[{...row}]:[],error:null});}};return chain;});
 return {row,writes,db:{from} as unknown as SupabaseClient<Database>,wasDeleted:()=>deleted};
}
beforeEach(()=>{ request.mockReset(); });
describe('saved staff payment lifecycle',()=>{
 it('keeps a saved order on link failure and releases the reservation',async()=>{const {db,row}=fakeDb();request.mockRejectedValue(new Error('provider failure'));const r=await ensureEntryLink(db,row.id);expect(r.notice).toContain('Order saved');expect(row.payment_status).toBe('pending');expect(row.payment_link_id).toBeNull();expect(JSON.parse(row.ai_summary!).busy).toBeUndefined();});
 it('saves provider link without marking paid',async()=>{const {db,row}=fakeDb();request.mockResolvedValueOnce({payment_links:[]}).mockResolvedValueOnce({id:'plink_test',short_url:'https://rzp.io/test'});await ensureEntryLink(db,row.id);expect(row.payment_link_id).toBe('plink_test');expect(row.payment_status).toBe('pending');});
 it('marks verified payment paid and makes it kitchen eligible',async()=>{const {db,row}=fakeDb({payment_link_id:'plink_test'});request.mockResolvedValue({status:'paid',amount:21000,amount_paid:21000,currency:'INR',payments:[{payment_id:'pay_test'}]});await checkEntryPayment(db,row.id);expect(row.payment_status).toBe('paid');expect(row.razorpay_payment_id).toBe('pay_test');expect(row.needs_attention).toBe(true);});
 it('checks a link no more than once per 15 seconds',async()=>{const {db,row}=fakeDb({payment_link_id:'plink_test'});request.mockResolvedValue({status:'created',amount_paid:0});await checkEntryPayment(db,row.id);await checkEntryPayment(db,row.id);expect(request).toHaveBeenCalledTimes(1);});
 it('does not overlap creation while another request owns the order',async()=>{const {db,row}=fakeDb({ai_summary:JSON.stringify({busy:Date.now()})});const r=await ensureEntryLink(db,row.id);expect(request).not.toHaveBeenCalled();expect(r.notice).toContain('progress');});
 it('preserves just-paid orders instead of changing to delivery payment',async()=>{const {db,row}=fakeDb({payment_link_id:'plink_test'});request.mockResolvedValue({status:'paid',amount:21000,amount_paid:21000,currency:'INR',payments:[{payment_id:'pay_test'}]});const r=await closeEntryLink(db,row.id,'cod');expect(r.paid).toBe(true);expect(row.payment_status).toBe('paid');expect(row.payment_method).toBe('online');});
 it('cancels a paid order and keeps the refund flag',async()=>{const {db,row}=fakeDb({payment_status:'paid'});await closeEntryLink(db,row.id,'cancel');expect(row.order_status).toBe('cancelled');expect(row.payment_status).toBe('paid');expect(row.refund_needed).toBe(true);expect(request).not.toHaveBeenCalled();});
 it('cancels an unpaid link before deletion',async()=>{const {db,row,wasDeleted}=fakeDb({payment_link_id:'plink_test'});request.mockResolvedValueOnce({status:'created',amount_paid:0}).mockResolvedValueOnce({status:'cancelled'});await closeEntryLink(db,row.id,'delete');expect(wasDeleted()).toBe(true);expect(request).toHaveBeenLastCalledWith('payment_links/plink_test/cancel',{method:'POST'});});
});
it('recovers and cancels a link whose local save failed before changing to cash',async()=>{const {db,row}=fakeDb();request.mockResolvedValueOnce({payment_links:[{id:'plink_recovered'}]}).mockResolvedValueOnce({status:'created',amount_paid:0}).mockResolvedValueOnce({status:'cancelled'});await closeEntryLink(db,row.id,'cod');expect(row.payment_method).toBe('cod');expect(request).toHaveBeenNthCalledWith(3,'payment_links/plink_recovered/cancel',{method:'POST'});});
