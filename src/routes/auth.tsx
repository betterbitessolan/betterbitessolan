import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import logo from '@/assets/logo.jpg.asset.json';

export const Route = createFileRoute('/auth')({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: 'Team sign-in — Better Bites' }, { name: 'description', content: 'Secure Better Bites team sign-in.' }, { property: 'og:title', content: 'Team sign-in — Better Bites' }, { property: 'og:description', content: 'Secure Better Bites team sign-in.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminLogin,
});
function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <main className="min-h-screen bg-background px-6 py-20 font-sans text-foreground"><form className="mx-auto grid max-w-sm gap-5" onSubmit={async e => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const normalized = username.trim().toLowerCase();
      if (!/^[a-z0-9_-]+$/.test(normalized)) throw new Error('Enter a valid username.');
      const { error } = await supabase.auth.signInWithPassword({ email: `${normalized}@app.local`, password });
      if (error) throw new Error('Incorrect username or password.');
      setPassword(''); await navigate({ to: '/admin' });
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign-in failed.'); } finally { setBusy(false); }
  }}><Link to="/" className="flex items-center gap-3 font-bold"><img src={logo.url} className="size-14 rounded-full" alt="Better Bites" />Better Bites</Link><h1 className="mt-6 text-3xl font-bold">Team sign-in</h1><label className="grid gap-2">Username<Input autoComplete="username" required value={username} onChange={e => setUsername(e.target.value)} /></label><label className="grid gap-2">Password<Input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>{error && <p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy} type="submit">{busy ? 'Signing in…' : 'Sign in'}</Button></form></main>;
}