import { it, expect, vi } from 'vitest';
const { rpc } = vi.hoisted(()=>({rpc:vi.fn().mockResolvedValue({data:false,error:null})}));
vi.mock('@tanstack/react-start',()=>({ createServerFn:()=> { const builder={middleware:()=>builder,inputValidator:()=>builder,handler:(fn:unknown)=>fn};return builder;} }));
vi.mock('@/integrations/supabase/auth-middleware',()=>({requireSupabaseAuth:{}}));
import { getEntryCatalog, saveWhatsAppEntry, entryPaymentAction } from '@/lib/whatsapp-entry.functions';
for (const [name,fn] of [['catalog',getEntryCatalog],['save',saveWhatsAppEntry],['payment action',entryPaymentAction]] as const) it(`denies non-admin ${name} before any privileged work`,async()=>{
 const handler=fn as unknown as (input:unknown)=>Promise<unknown>;
 await expect(handler({context:{supabase:{rpc},userId:'not-admin'},data:{id:'test',action:'retry'}})).rejects.toThrow('Admin access required.');
});
