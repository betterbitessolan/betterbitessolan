import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { deletePanelOrder } from '@/lib/order-admin.server';

describe('false/test order deletion permission', () => {
  it('does not touch orders when the signed-in user is not an admin', async () => {
    const auth = { rpc: vi.fn().mockResolvedValue({ data: false, error: null }) };
    const from = vi.fn();
    const db = { from } as unknown as SupabaseClient<Database>;
    await expect(deletePanelOrder(auth, 'customer-user', db, 'b6ea7c52-0000-4000-8000-000000000003')).rejects.toThrow('Admin access required.');
    expect(from).not.toHaveBeenCalled();
  });

  it('lets a server-validated admin delete only the selected order', async () => {
    const auth = { rpc: vi.fn().mockResolvedValue({ data: true, error: null }) };
    const single = vi.fn().mockResolvedValue({ data: { id: 'b6ea7c52-0000-4000-8000-000000000003' }, error: null });
    const select = vi.fn().mockReturnValue({ single });
    const eq = vi.fn().mockReturnValue({ select });
    const remove = vi.fn().mockReturnValue({ eq });
    const from = vi.fn().mockReturnValue({ delete: remove });
    const db = { from } as unknown as SupabaseClient<Database>;
    await expect(deletePanelOrder(auth, 'admin-user', db, 'b6ea7c52-0000-4000-8000-000000000003')).resolves.toEqual({ ok: true });
    expect(from).toHaveBeenCalledWith('orders');
    expect(eq).toHaveBeenCalledWith('id', 'b6ea7c52-0000-4000-8000-000000000003');
  });
});
