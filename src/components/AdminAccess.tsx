import { Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from './ui/button';

export function AdminAccess() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data } = useQuery({ queryKey: ['admin-identity'], queryFn: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user;
  } });
  return <span className="inline-flex items-center gap-1"><Link to="/admin" className="text-sm text-muted-foreground">{data ? 'Admin panel' : 'Admin sign-in'}</Link>{data && <Button size="sm" variant="ghost" onClick={async () => {
    await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true });
  }}>Sign out</Button>}</span>;
}