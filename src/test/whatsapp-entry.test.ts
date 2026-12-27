import { describe, it, expect } from 'vitest';
import { parseWhatsAppMessage, priceEntry, WhatsAppEntryInput, entryMessage, type EntryMenu } from '@/lib/whatsapp-entry';
import { calculatePricing } from '@/lib/pricing';
const menu: EntryMenu[] = [
 { id:'oats',name:'Protein Oats Bowl',price:200,options:[],category:'Bowls' },
 { id:'muesli',name:'Muesli Bowl',price:170,options:['Milk','Greek Yogurt'],category:'Bowls' },
 { id:'paneer15',name:'Sautéed Paneer Sub · 15 cm',price:220,options:[],category:'Subs' },
 { id:'paneer30',name:'Sautéed Paneer Sub · 30 cm',price:400,options:[],category:'Subs' },
 { id:'honey',name:'Honey',price:20,options:[],category:'Add-ons' },
];
describe('staff message parser', () => {
 it('reads prefix/suffix quantities and customer fields', () => { const r=parseWhatsAppMessage('2 x Protein Oats Bowl\nProtein Oats Bowl x2\nName: Test\nPhone: 9876543210\nAddress: Mall Road\nSolan 173212',menu); expect(r.items.map(i=>i.qty)).toEqual([2,2]);expect(r.name).toBe('Test');expect(r.phone).toBe('+919876543210');expect(r.address).toBe('Mall Road\nSolan 173212');expect(r.unmatched).toEqual([]); });
 it('reads explicit Catalog quantity and website price lines',()=>{const r=parseWhatsAppMessage('Protein Oats Bowl\nQuantity: 2\n1 x Muesli Bowl (Milk) - ₹170\nSubtotal: ₹570\nGST (5%): ₹24',menu); expect(r.items).toHaveLength(2);expect(r.items[0]?.qty).toBe(2);expect(r.items[1]?.option).toBe('Milk');expect(r.unmatched).toEqual([]);});
 it('does not guess sizes, missing options or unknown lines',()=>{const r=parseWhatsAppMessage('paneer sub\n1 x Muesli Bowl\nplease call me\nPhone: 1234',menu);expect(r.items).toEqual([]);expect(r.unmatched).toEqual(['paneer sub','1 x Muesli Bowl','please call me','Phone: 1234']);});
 it('associates a website add-on only when a single dish and quantity match',()=>{expect(parseWhatsAppMessage('2 x Protein Oats Bowl\n2 x Honey [Add-on] - ₹40',menu).items[0]?.addons).toEqual(['honey']);expect(parseWhatsAppMessage('1 x Protein Oats Bowl\n1 x Muesli Bowl (Milk)\n1 x Honey [Add-on]',menu).unmatched).toContain('1 x Honey [Add-on]');});
});
describe('live staff pricing',()=>{
 for(const subtotal of [200,201]) it(`equals website pricing at ${subtotal}`,()=>{const r=priceEntry([{id:'oats',qty:1,addons:[]}],[{...menu[0]!,price:subtotal}],10);expect(r).toMatchObject(calculatePricing(subtotal,10));expect(r.discount).toBe(subtotal===200?0:30);});
 it('prices add-ons per dish and uses the same offer',()=>{const r=priceEntry([{id:'oats',qty:2,addons:['honey']}],menu,10);expect(r).toMatchObject(calculatePricing(440,10));expect(r.items[0]?.price).toBe(220);});
 it('rejects unavailable items and invalid required options',()=>{expect(()=>priceEntry([{id:'muesli',qty:1,addons:[]}],menu,0)).toThrow('option');expect(()=>priceEntry([{id:'missing',qty:1,addons:[]}],menu,0)).toThrow('available');expect(()=>priceEntry([{id:'oats',qty:1,addons:['bad']}],menu,0)).toThrow('add-on');});
});
const input={id:'a0000000-0000-4000-8000-000000000001',name:'Test',phone:'9876543210',fulfillment:'pickup',payment:'cod',items:[{id:'oats',qty:1,addons:[]}]};
it('pickup needs no address but delivery uses existing delivery restrictions',()=>{expect(WhatsAppEntryInput.parse(input).phone).toBe('+919876543210');expect(WhatsAppEntryInput.safeParse({...input,fulfillment:'delivery',address:'Elsewhere 171001'}).success).toBe(false);expect(WhatsAppEntryInput.safeParse({...input,fulfillment:'delivery',address:'Mall Road'}).success).toBe(true);});
it('formats link and pickup messages without inventing payment',()=>{const order={id:input.id,customer_name:'Test',address:'PICKUP',items:[{name:'Oats',qty:1,price:200}],discount:0,cgst:5,sgst:5,total:210,service_charge:0,payment_method:'online',payment_status:'pending',payment_link_url:'https://rzp.io/example'};expect(entryMessage(order)).toContain('Pay securely here: https://rzp.io/example');expect(entryMessage(order)).not.toContain('Discount:');expect(entryMessage({...order,payment_method:'cod'})).toContain('at pickup');});
it('does not count pending WhatsApp links as income or kitchen work', async()=>{const {summarizeOrders}=await import('@/lib/admin-dashboard');const {isKitchenOrder}=await import('@/lib/kitchen-orders');const order={id:'test',created_at:new Date().toISOString(),total:210,discount:0,cgst:5,sgst:5,payment_method:'online',payment_status:'pending',order_status:'pending',refund_needed:false};expect(summarizeOrders([order]).revenueReceived).toBe(0);expect(summarizeOrders([order]).pendingPaymentValue).toBe(210);expect(isKitchenOrder(order)).toBe(false);expect(isKitchenOrder({...order,payment_status:'paid'})).toBe(true);});
