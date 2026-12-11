import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { normalizeIndianPhone } from '@/lib/customer-phone';
import { authenticationClaimsFromToken, hasOtpAuthentication, verifiedCustomerFromUser, type VerifiedCustomer } from '@/lib/customer-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type { VerifiedCustomer } from '@/lib/customer-auth';

interface CustomerSessionValue {
  customer: VerifiedCustomer | null;
  loading: boolean;
  setCustomer: (customer: VerifiedCustomer | null) => void;
}

const CustomerSession = createContext<CustomerSessionValue | null>(null);

export function CustomerSessionProvider({ children, authVersion = 0 }: { children: ReactNode; authVersion?: number }) {
  const [customer, setCustomer] = useState<VerifiedCustomer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]).then(([userResult, sessionResult]) => {
      if (!active) return;
      const verified = verifiedCustomerFromUser(userResult.data.user);
      const claims = authenticationClaimsFromToken(sessionResult.data.session?.access_token);
      setCustomer(verified && claims && hasOtpAuthentication(claims) ? verified : null);
      setLoading(false);
    });
    return () => { active = false; };
  }, [authVersion]);

  return <CustomerSession.Provider value={{ customer, loading, setCustomer }}>{children}</CustomerSession.Provider>;
}

export function useCustomerSession() {
  const value = useContext(CustomerSession);
  if (!value) throw new Error('useCustomerSession outside CustomerSessionProvider');
  return value;
}

export function CustomerPhoneAuth({ onVerified }: { onVerified: (customer: VerifiedCustomer) => void }) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function sendCode() {
    const normalized = normalizeIndianPhone(phone);
    if (!normalized) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBusy(true); setError(''); setMessage('');
    const { error: otpError } = await supabase.auth.signInWithOtp({ phone: normalized });
    setBusy(false);
    if (otpError) {
      setError(otpError.message === 'Phone provider not enabled' || /provider|unsupported/i.test(otpError.message)
        ? 'Mobile code sign-in is not active yet. Please contact us on WhatsApp for help.'
        : 'Could not send the login code. Please try again.');
      return;
    }
    setSentTo(normalized);
    setMessage(`Enter the 6-digit code sent to ${normalized}.`);
  }

  async function verifyCode() {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code from the SMS.');
      return;
    }
    setBusy(true); setError('');
    const { data, error: verifyError } = await supabase.auth.verifyOtp({ phone: sentTo, token: code, type: 'sms' });
    setBusy(false);
    const user: User | null = data.user;
    const customer = verifiedCustomerFromUser(user);
    if (verifyError || !user || !customer) {
      setError('That code did not work. Check it and try again.');
      return;
    }
    onVerified(customer);
  }

  return <div className="grid gap-3 rounded-lg border bg-card p-4 text-card-foreground">
    <div>
      <h2 className="font-semibold">Verify your mobile number</h2>
      <p className="mt-1 text-sm text-muted-foreground">We’ll send a one-time SMS code. Your orders stay private to this number.</p>
    </div>
    <label className="grid gap-1 text-sm font-medium">Mobile number
      <div className="flex gap-2">
        <Input type="tel" inputMode="tel" autoComplete="tel" value={phone} maxLength={16} placeholder="98765 43210" disabled={busy || Boolean(sentTo)} onChange={event => { setPhone(event.target.value); setError(''); }} />
        {sentTo && <Button type="button" variant="outline" disabled={busy} onClick={() => { setSentTo(''); setCode(''); setMessage(''); }}>Change</Button>}
      </div>
    </label>
    {sentTo && <label className="grid gap-1 text-sm font-medium">SMS code
      <Input inputMode="numeric" autoComplete="one-time-code" value={code} maxLength={6} placeholder="123456" disabled={busy} onChange={event => { setCode(event.target.value.replace(/\D/g, '')); setError(''); }} />
    </label>}
    <Button type="button" disabled={busy} onClick={() => void (sentTo ? verifyCode() : sendCode())}>
      {busy ? 'Please wait…' : sentTo ? 'Verify and continue' : 'Send login code'}
    </Button>
    {sentTo && <Button type="button" variant="link" className="h-auto p-0" disabled={busy} onClick={() => void sendCode()}>Resend code</Button>}
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}
