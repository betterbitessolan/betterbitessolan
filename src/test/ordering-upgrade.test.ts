import { describe, expect, it } from 'vitest';
import { calculatePricing } from '../lib/pricing';
import { buildWhatsAppOrder, whatsappLink, customerStatusMessage, riderMessage } from '../lib/whatsapp-order';
import { matchesGoal, sortMenu, heroItem } from '../lib/menu-discovery';
import { isKitchenOpen } from '../lib/opening-hours';
import { OrderInput } from '../lib/order-input';
import { offerProgress } from '../lib/offer';
const coupon = { code: 'TEST', kind: 'fixed', value: 50, min_order: 0, active: true, expires_at: null };
describe('automatic food offer', () => {
 it('excludes exactly 200', () => expect(calculatePricing(200,0).discount).toBe(0));
 it('includes 201', () => expect(calculatePricing(201,0)).toMatchObject({ discount:30,total:180 }));
 it('uses a larger coupon only', () => expect(calculatePricing(300,0,coupon)).toMatchObject({ discount:50,coupon_code:'TEST' }));
 it('uses the offer instead of a smaller coupon', () => expect(calculatePricing(400,0,coupon)).toMatchObject({ discount:60,coupon_code:null }));
 it('excludes monthly plans', () => expect(calculatePricing(2999,0,null,Date.now(),false)).toMatchObject({discount:0,total:3149}));
 it('requires one more rupee at the exclusive threshold', () => expect(offerProgress(200)).toBe('Add ₹1 more to get 15% off'));
});
describe('WhatsApp ordering', () => {
 it('builds item options, add-ons, full summary and delivery details', () => { const text=buildWhatsAppOrder([{name:'Muesli Bowl',option:'Greek Yogurt',qty:2,price:170,kind:'item'},{name:'Nuts & café · honey',qty:1,price:30,kind:'addon'}],{subtotal:370,discount:56,service_charge:10,cgst:8,sgst:8,total:340},{name:'René & Co',phone:'+919876543210',address:'Solan',note:'less honey',reference:'abcdef-123'}); expect(text).toContain('2 x Muesli Bowl (Greek Yogurt) - ₹340');expect(text).toContain('[Add-on] - ₹30');expect(text).toContain('Order reference: ABCDEF');expect(text).toContain('GST (5%): ₹16');expect(text).toContain('Cooking request: less honey');const url=new URL(whatsappLink(text));expect(url.pathname).toBe('/919317050565');expect(url.searchParams.get('text')).toBe(text); });
 it('leaves blank details for chat-first carts', () => expect(buildWhatsAppOrder([],{subtotal:0,discount:0,cgst:0,sgst:0,total:0})).toContain('Name: \nPhone: \nAddress: '));
 it('retains 200 characters of cooking request with a separate marker flag', () => expect(OrderInput.parse({name:'Test',phone:'9876543210',address:'12 Mall Road',city:'Solan',state:'Himachal Pradesh',postalCode:'173212',note:'x'.repeat(200),whatsapp:true,items:[{name:'Dish',qty:1,price:100}]}).note).toHaveLength(200));
 it('matches staff status and reference', () => expect(customerStatusMessage('abcdef','preparing')).toContain('ABCDEF is being prepared'));
 it('collects zero for a paid online rider order', () => { const text=riderMessage({id:'abcdef',customer_name:'Test',phone:'9876543210',address:'Mall Road & Solan',total:100,payment_method:'online',payment_status:'paid',items:[]});expect(text).toContain('Amount to collect: ₹0');expect(text).toContain('query=Mall%20Road%20%26%20Solan'); });
});
const item={id:'one',name:'one',description:'',category:'Bowls' as const,image:'',price:150,protein:20,kcal:400};
describe('live goal filtering', () => {
 it('includes muscle at 20g', () => {expect(matchesGoal(item,'muscle')).toBe(true);expect(matchesGoal({...item,protein:19},'muscle')).toBe(false);});
 it('includes light at 400 kcal, not missing nutrition', () => {expect(matchesGoal(item,'light')).toBe(true);expect(matchesGoal({...item,kcal:null},'light')).toBe(false);});
 it('includes budget at 150', () => {expect(matchesGoal(item,'budget')).toBe(true);expect(matchesGoal({...item,price:151},'budget')).toBe(false);});
 it('includes filling at 500 kcal', () => {expect(matchesGoal(item,'fill')).toBe(false);expect(matchesGoal({...item,kcal:500},'fill')).toBe(true);});
 it('sorts protein and picks live hero fallback', () => {const high={...item,id:'high',protein:36};expect(sortMenu([item,high],'protein')[0]?.id).toBe('high');expect(heroItem([item,high])?.id).toBe('high');});
});
describe('India kitchen hours', () => {
 for(const [time,open] of [['07:29',false],['07:30',true],['19:29',true],['19:30',false]] as const) it(time,()=>expect(isKitchenOpen(new Date(`2026-12-27T${time}:00+05:30`))).toBe(open));
});
