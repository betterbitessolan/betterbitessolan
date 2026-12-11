import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { normalizeIndianPhone } from '@/lib/customer-phone';

export interface VerifiedCustomer {
  id: string;
  phone: string;
}

export function verifiedCustomerFromUser(user: Pick<User, 'id' | 'phone' | 'phone_confirmed_at'> | null | undefined): VerifiedCustomer | null {
  const phone = normalizeIndianPhone(user?.phone ?? '');
  return user?.id && user.phone_confirmed_at && phone ? { id: user.id, phone } : null;
}

export function hasOtpAuthentication(claims: unknown) {
  if (!claims || typeof claims !== 'object' || !('amr' in claims)) return false;
  const methods = claims.amr;
  return Array.isArray(methods) && methods.some(entry =>
    entry === 'otp' || (entry !== null && typeof entry === 'object' && 'method' in entry && entry.method === 'otp'),
  );
}

export function authenticationClaimsFromToken(token?: string): Record<string, unknown> | null {
  const segment = token?.split('.')[1];
  if (!segment) return null;
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const claims: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
    return claims && typeof claims === 'object' && !Array.isArray(claims)
      ? claims as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

export async function requireVerifiedCustomer(
  supabase: SupabaseClient<Database>,
  userId: string,
  claims: unknown,
  suppliedPhone?: string,
): Promise<VerifiedCustomer> {
  const { data, error } = await supabase.auth.getUser();
  const customer = verifiedCustomerFromUser(data.user);
  const inputPhone = suppliedPhone === undefined ? customer?.phone : normalizeIndianPhone(suppliedPhone);
  if (
    error
    || !customer
    || customer.id !== userId
    || !hasOtpAuthentication(claims)
    || !inputPhone
    || customer.phone !== inputPhone
  ) {
    throw new Error('Verify the same mobile number with an SMS code before ordering.');
  }
  return customer;
}
