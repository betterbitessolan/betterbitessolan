import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { CrmRange, CrmSaleInput, CrmExpenseInput, CrmMenuInput, CrmChannelInput, calculateCrmSale, type CrmReport } from './crm';

export const getCrm = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => CrmRange.parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Admin access required.');
  const db = context.supabase;
  const [menu, channels, report, sales, expenses] = await Promise.all([
    db.from('crm_menu_items').select('*').order('category').order('name'), db.from('crm_channels').select('*').order('id'),
    db.rpc('crm_report', { date_from: data.from, date_to: data.to }),
    db.from('crm_sales').select('*', { count: 'exact' }).gte('sale_date', data.from).lte('sale_date', data.to).order('sale_date', { ascending: false }).order('id').range(data.page * 25, data.page * 25 + 24),
    db.from('crm_expenses').select('*', { count: 'exact' }).gte('expense_date', data.from).lte('expense_date', data.to).order('expense_date', { ascending: false }).order('id').range(data.page * 25, data.page * 25 + 24),
  ]);
  if (menu.error || channels.error || report.error || sales.error || expenses.error) throw new Error('CRM information could not load.');
  return { menu: menu.data, channels: channels.data, report: report.data as unknown as CrmReport, sales: sales.data, expenses: expenses.data, salesCount: sales.count ?? 0, expenseCount: expenses.count ?? 0 };
});
export const saveCrmSale = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => CrmSaleInput.parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Admin access required.');
  const [menu, channel] = await Promise.all([context.supabase.from('crm_menu_items').select('*').in('id', data.items.map(i => i.id)), context.supabase.from('crm_channels').select('*').eq('id', data.channel).single()]);
  if (menu.error || channel.error || !channel.data) throw new Error('Menu or channel unavailable.');
  const items = data.items.map(i => { const item = menu.data.find(m => m.id === i.id); if (!item) throw new Error('Unknown CRM item.'); return { ...item, qty: i.qty }; });
  const breakdown = calculateCrmSale(items, data.discount, data.delivery, channel.data, data.payout);
  const result = await context.supabase.from('crm_sales').insert({ ...breakdown, sale_date: data.date, channel: data.channel, reference: data.reference, customer_name: data.name, phone: data.phone ? data.phone.replace(/\D/g, '').slice(-10) : '', items, note: data.note });
  if (result.error) throw new Error(result.error.code === '23505' ? 'This channel reference already exists. Use a unique order or daily-sales reference.' : 'Sale could not be saved.');
  return { ok: true };
});
export const saveCrmExpense = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => CrmExpenseInput.parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }); if (role.error || !role.data) throw new Error('Admin access required.');
  const r = await context.supabase.from('crm_expenses').insert({ expense_date: data.date, category: data.category, amount: data.amount, note: data.note }); if (r.error) throw new Error('Expense could not be saved.'); return { ok: true };
});
export const saveCrmMenu = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => CrmMenuInput.parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }); if (role.error || !role.data) throw new Error('Admin access required.');
  const r = await context.supabase.from('crm_menu_items').update(data).eq('id', data.id).select('id').single(); if (r.error) throw new Error('Costing could not be saved.'); return { ok: true };
});
export const saveCrmChannel = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => CrmChannelInput.parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }); if (role.error || !role.data) throw new Error('Admin access required.');
  const r = await context.supabase.from('crm_channels').update(data).eq('id', data.id).select('id').single(); if (r.error) throw new Error('Channel could not be saved.'); return { ok: true };
});
export const deleteCrmEntry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => z.object({ type: z.enum(['sale', 'expense']), id: z.string().uuid() }).parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }); if (role.error || !role.data) throw new Error('Admin access required.');
  const r = await context.supabase.from(data.type === 'sale' ? 'crm_sales' : 'crm_expenses').delete().eq('id', data.id).select('id').single(); if (r.error) throw new Error('Entry could not be deleted.'); return { ok: true };
});
