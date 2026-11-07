import { describe, expect, it, vi } from 'vitest';
import { requirePanelAdmin } from '../lib/panel-access.server';

describe('merged panel permissions', () => {
  it('allows the server-confirmed admin role for order management', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await expect(requirePanelAdmin({ rpc }, 'admin-user')).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith('has_role', { _user_id: 'admin-user', _role: 'admin' });
  });
  it('rejects signed-in users without the admin role', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    await expect(requirePanelAdmin({ rpc }, 'staff-user')).rejects.toThrow('Admin access required.');
  });
  it('fails closed when role validation fails', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: { message: 'Unavailable' } });
    await expect(requirePanelAdmin({ rpc }, 'admin-user')).rejects.toThrow('Admin access required.');
  });
});