import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { requirePanelAdmin } from '@/lib/panel-access.server';

export async function deletePanelOrder(
  auth: Pick<SupabaseClient<Database>, 'rpc'>,
  userId: string,
  db: SupabaseClient<Database>,
  orderId: string,
) {
  await requirePanelAdmin(auth, userId);
  const { data: deleted, error } = await db.from('orders').delete().eq('id', orderId).select('id').single();
  if (error || !deleted) throw new Error('Could not delete this order.');
  return { ok: true };
}
