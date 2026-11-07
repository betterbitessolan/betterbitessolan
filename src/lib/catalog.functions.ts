import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error('Menu unavailable. Please try again.');
  const db = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith('sb_')) headers.delete('Authorization');
    headers.set('apikey', key);
    return fetch(input, { ...init, headers });
  } } });
  const [menu, settings] = await Promise.all([db.from('menu_items').select('*').eq('active', true).order('sort_order'), db.from('store_settings').select('service_charge').eq('id', 1).single()]);
  if (menu.error || settings.error) throw new Error('Menu unavailable. Please try again.');
  return { items: menu.data, serviceCharge: settings.data.service_charge };
});