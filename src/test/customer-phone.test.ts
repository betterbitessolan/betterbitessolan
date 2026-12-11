import { describe, expect, it } from 'vitest';
import { normalizeIndianPhone } from '@/lib/customer-phone';

describe('verified customer mobile numbers', () => {
  it('normalizes a 10-digit Indian mobile for OTP and order ownership', () => {
    expect(normalizeIndianPhone('98765 43210')).toBe('+919876543210');
  });

  it('accepts the same mobile with the Indian country code or leading zero', () => {
    expect(normalizeIndianPhone('+91 98765 43210')).toBe('+919876543210');
    expect(normalizeIndianPhone('09876543210')).toBe('+919876543210');
  });

  it.each(['1234567890', '987654321', '+1 202 555 0123', ''])('rejects invalid or unsupported number %s', value => {
    expect(normalizeIndianPhone(value)).toBeNull();
  });
});
