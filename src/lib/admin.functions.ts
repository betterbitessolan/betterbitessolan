import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

export const checkAdmin = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (error || !data) throw new Error('Admin access required.');
  return { ok: true };
});

export const changeAdminPassword = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ current: z.string().min(1).max(128), password: z.string().min(8).max(128) }).parse(d))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error || !role.data) throw new Error('Admin access required.');
    const user = await context.supabase.auth.getUser();
    const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key || !user.data.user?.email) throw new Error('Password change unavailable.');
    const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const verified = await auth.auth.signInWithPassword({ email: user.data.user.email, password: data.current });
    if (verified.error || verified.data.user?.id !== context.userId) throw new Error('Current password is incorrect.');
    const result = await auth.auth.updateUser({ password: data.password, current_password: data.current });
    if (result.error) throw new Error('Password could not be changed. Please try another password.');
    return { ok: true };
  });