import { afterEach, expect, it, vi } from 'vitest';
import { Route } from '../routes/api/public/mobile-orders';
const { from }=vi.hoisted(()=>({from:vi.fn()}));
vi.mock('../lib/mobile-orders.server',()=>({isValidMobileAuthorization:(h:string|null,s:string)=>h===`Bearer ${s}`}));
vi.mock('@/integrations/supabase/client.server',()=>({supabaseAdmin:{from}}));
const get=(Route.options.server as {handlers:{GET:(c:{request:Request})=>Promise<Response>}}).handlers.GET;
const request=(key?:string)=>new Request('https://dailybetterbites.com/api/public/mobile-orders?app_order_id=app123',{headers:key?{authorization:`Bearer ${key}`}:{}});
afterEach(()=>{vi.unstubAllEnvs();from.mockReset();});
function result(data:unknown){const q={select:vi.fn(),eq:vi.fn(),maybeSingle:vi.fn().mockResolvedValue({data,error:null})};q.select.mockReturnValue(q);q.eq.mockReturnValue(q);from.mockReturnValue(q);return q;}
it('rejects no key and wrong key before reading',async()=>{vi.stubEnv('MOBILE_APP_SYNC_SECRET','test');expect((await get({request:request()})).status).toBe(401);expect((await get({request:request('wrong')})).status).toBe(401);expect(from).not.toHaveBeenCalled();});
it('returns 404 for unknown order',async()=>{vi.stubEnv('MOBILE_APP_SYNC_SECRET','test');result(null);expect((await get({request:request('test')})).status).toBe(404);});
it('returns only minimal status fields',async()=>{vi.stubEnv('MOBILE_APP_SYNC_SECRET','test');const q=result({app_order_id:'app123',app_order_number:'ABC123',order_status:'preparing'});const r=await get({request:request('test')});expect(await r.json()).toEqual({app_order_id:'app123',order_number:'ABC123',status:'preparing',status_label:'Preparing'});expect(q.select).toHaveBeenCalledWith('app_order_id, app_order_number, order_status');expect(q.eq).toHaveBeenCalledWith('source','mobile_app');expect(r.headers.get('cache-control')).toBe('no-store');});
