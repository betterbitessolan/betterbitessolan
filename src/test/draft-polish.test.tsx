import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { CartProvider } from '@/lib/cart';
import { MenuItemCard } from '@/components/MenuItemCard';
import { isKitchenOrder, isUnfinishedOnlineOrder } from '@/lib/kitchen-orders';
import { retireUnpaidOrder } from '@/lib/payment-recovery.server';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
const { readPaid } = vi.hoisted(() => ({ readPaid: vi.fn() }));
vi.mock('@/lib/razorpay.server', () => ({ readPaidPayment: readPaid }));
vi.mock('@/lib/catalog', () => ({ useCatalog: () => ({ menu: [], addons: [{ id:'nuts', name:'Nuts', price:30 }], serviceCharge:0 }) }));
const bowl = { id:'bowl', name:'Test Bowl', description:'Bowl', category:'Bowls' as const, price:150, protein:20, kcal:400, image:'/food.jpg' };
beforeEach(() => { cleanup(); localStorage.clear(); vi.clearAllMocks(); window.matchMedia = vi.fn().mockReturnValue({ matches:true }); });
describe('fast adding', () => {
 it('adds a bowl without opening details and offers non-blocking extras', () => { render(<CartProvider><MenuItemCard item={bowl} /></CartProvider>); fireEvent.click(screen.getByRole('button',{name:'Add Test Bowl to order'})); expect(screen.queryByRole('dialog')).toBeNull(); expect(screen.getByText('Make it yours')).toBeTruthy(); fireEvent.click(screen.getByRole('button',{name:'Add one Test Bowl'})); expect(screen.getByText('2')).toBeTruthy(); fireEvent.click(screen.getByRole('button',{name:'More'})); expect(screen.getByRole('dialog')).toBeTruthy(); expect(screen.getAllByRole('button',{name:'Remove one Test Bowl'})).toHaveLength(2); });
 it('keeps mobile required-option choice flow', () => { render(<CartProvider><MenuItemCard item={{...bowl,options:['Greek Yogurt','Milk']}} /></CartProvider>); fireEvent.click(screen.getByRole('button',{name:'Add Test Bowl to order'})); expect(screen.getByRole('dialog')).toBeTruthy(); expect(screen.getAllByRole('radio',{name:'Greek Yogurt'})).toHaveLength(2); });
 it('only displays protein value at 12g or above per 100 rupees', () => { render(<CartProvider><MenuItemCard item={{...bowl,protein:17}} /></CartProvider>); expect(screen.queryByText(/protein per ₹100/)).toBeNull(); cleanup(); render(<CartProvider><MenuItemCard item={{...bowl,protein:18}} /></CartProvider>); expect(screen.getByText('12.0g protein per ₹100')).toBeTruthy(); });
});
describe('kitchen eligibility', () => {
 it('excludes pending online payment from attention and arrivals', () => { expect(isKitchenOrder({payment_method:'online',payment_status:'pending',order_status:'pending'})).toBe(false); expect(isUnfinishedOnlineOrder({payment_method:'online',payment_status:'pending'})).toBe(true); });
 it('includes paid online and delivery orders but never cancelled ones', () => { expect(isKitchenOrder({payment_method:'online',payment_status:'paid',order_status:'pending'})).toBe(true); expect(isKitchenOrder({payment_method:'cod',payment_status:'pending',order_status:'pending'})).toBe(true); expect(isKitchenOrder({payment_method:'online',payment_status:'paid',order_status:'cancelled'})).toBe(false); });
});
function fakeDb(payment_status='pending') { const filters: [string,unknown][]=[]; const updated=vi.fn(); const chain = { select: vi.fn().mockReturnThis(), eq: vi.fn((key:string,value:unknown) => { filters.push([key,value]); return chain; }), single:vi.fn().mockResolvedValue({data:{total:200,payment_status,payment_method:'online',order_status:'pending'},error:null}), update:updated, then:(resolve:(v:unknown)=>void)=>resolve({data:[{id:'id'}],error:null}) }; updated.mockReturnValue(chain); return { db:{from:vi.fn().mockReturnValue(chain)} as unknown as SupabaseClient<Database>,filters,updated }; }
describe('retiring unfinished payments before replacement', () => {
 it('requires both original identifiers and pending status before cancelling', async () => { readPaid.mockResolvedValue(null); const {db,filters,updated}=fakeDb(); await retireUnpaidOrder(db,{orderId:'id',razorpayOrderId:'order_test'}); expect(filters).toContainEqual(['id','id']); expect(filters).toContainEqual(['razorpay_order_id','order_test']); expect(filters).toContainEqual(['payment_status','pending']); expect(updated).toHaveBeenCalledWith({order_status:'cancelled',needs_attention:false}); });
 it('does not create a delivery replacement if a late online payment completed', async () => { readPaid.mockResolvedValue('pay_test'); const {db,updated}=fakeDb(); await expect(retireUnpaidOrder(db,{orderId:'id',razorpayOrderId:'order_test'})).rejects.toThrow('may have completed'); expect(updated).not.toHaveBeenCalled(); });
 it('does not cancel an already paid order', async () => { const {db,updated}=fakeDb('paid'); await expect(retireUnpaidOrder(db,{orderId:'id',razorpayOrderId:'order_test'})).rejects.toThrow('may have completed'); expect(updated).not.toHaveBeenCalled(); expect(readPaid).not.toHaveBeenCalled(); });
});
