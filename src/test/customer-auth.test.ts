import { describe, expect, it } from 'vitest';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { authenticationClaimsFromToken, hasOtpAuthentication, requireVerifiedCustomer, verifiedCustomerFromUser } from '@/lib/customer-auth';

const userId = '4d2ee412-86d4-4f64-9e4f-e94923fbf0d8';
const otpClaims = { amr: [{ method: 'otp', timestamp: 1 }] };

function user(overrides: Partial<User> = {}) {
  return {
    id: userId,
    phone: '+919876543210',
    phone_confirmed_at: '2026-12-11T17:00:00.000Z',
    ...overrides,
  } as User;
}

function clientWith(foundUser: User | null) {
  return {
    auth: { getUser: async () => ({ data: { user: foundUser }, error: null }) },
  } as unknown as SupabaseClient<Database>;
}

describe('confirmed phone OTP customer access', () => {
  it('accepts a confirmed phone, matching Auth user and OTP session', async () => {
    await expect(requireVerifiedCustomer(clientWith(user()), userId, otpClaims, '98765 43210')).resolves.toEqual({
      id: userId,
      phone: '+919876543210',
    });
  });

  it('rejects a populated but unconfirmed phone', async () => {
    await expect(requireVerifiedCustomer(clientWith(user({ phone_confirmed_at: undefined })), userId, otpClaims, '+919876543210'))
      .rejects.toThrow('Verify the same mobile number');
  });

  it('rejects a password-only session even when the phone is confirmed', async () => {
    await expect(requireVerifiedCustomer(clientWith(user()), userId, { amr: [{ method: 'password' }] }, '+919876543210'))
      .rejects.toThrow('Verify the same mobile number');
  });

  it('rejects an order submitted for a different phone number', async () => {
    await expect(requireVerifiedCustomer(clientWith(user()), userId, otpClaims, '+919876543211'))
      .rejects.toThrow('Verify the same mobile number');
  });

  it('rejects a mismatch between the bearer user and Auth user', async () => {
    await expect(requireVerifiedCustomer(clientWith(user()), '1ca45f5b-3f9d-45b5-b09f-01f48d1d90ad', otpClaims))
      .rejects.toThrow('Verify the same mobile number');
  });

  it('rejects a missing Auth user for customer order reads', async () => {
    await expect(requireVerifiedCustomer(clientWith(null), userId, otpClaims))
      .rejects.toThrow('Verify the same mobile number');
  });

  it('recognizes object and string OTP authentication claims', () => {
    expect(hasOtpAuthentication(otpClaims)).toBe(true);
    expect(hasOtpAuthentication({ amr: ['otp'] })).toBe(true);
    expect(hasOtpAuthentication({})).toBe(false);
  });

  it('does not expose a customer session without phone confirmation', () => {
    expect(verifiedCustomerFromUser(user({ phone_confirmed_at: undefined }))).toBeNull();
  });

  it('reads OTP authentication from a restored session token', () => {
    const encoded = btoa(JSON.stringify(otpClaims)).replace(/=+$/, '');
    expect(authenticationClaimsFromToken(`header.${encoded}.signature`)).toEqual(otpClaims);
  });

  it('rejects malformed restored session tokens', () => {
    expect(authenticationClaimsFromToken('not-a-jwt')).toBeNull();
    expect(authenticationClaimsFromToken('header.%%%.signature')).toBeNull();
  });
});
