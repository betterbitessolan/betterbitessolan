import { afterEach, expect, it, vi } from 'vitest';
import { Route } from '../routes/api/public/menu';
const { read } = vi.hoisted(()=>({read:vi.fn()}));
vi.mock('../lib/catalog.server',()=>({readPublicCatalog:read}));
const handlers=(Route.options.server as {handlers:{GET:(c:{request:Request})=>Promise<Response>;OPTIONS:()=>Promise<Response>}}).handlers;
afterEach(()=>read.mockReset());
it('returns active public menu, absolute images, offer and CORS with 60s cache',async()=>{
 const dish={id:'dish',name:'Dish',description:'Food',category:'Bowls',price:150,options:[],kcal:400,protein:20,carbs:40,fat:10,image:'/dish.jpg',active:true};
 read.mockResolvedValue({items:[dish,{...dish,id:'hidden',active:false},{...dish,id:'honey',category:'Add-ons'}],serviceCharge:10});
 const r=await handlers.GET({request:new Request('https://dailybetterbites.com/api/public/menu')});expect(r.status).toBe(200);expect(r.headers.get('access-control-allow-origin')).toBe('*');expect(r.headers.get('cache-control')).toContain('max-age=60');const data=await r.json();expect(data).toMatchObject({currency:'INR',delivery_pin:'173212',gst_percent:5,service_charge:10,offer:{enabled:true,percent:15,min_subtotal_exclusive:200}});expect(data.items).toHaveLength(1);expect(data.items[0].image_url).toBe('https://dailybetterbites.com/dish.jpg');expect(data.addons).toEqual([{id:'honey',name:'Dish',price:150,protein:20}]);expect((await handlers.OPTIONS()).status).toBe(204);
});
it('does not cache failures',async()=>{read.mockRejectedValue(new Error('failed'));const r=await handlers.GET({request:new Request('https://dailybetterbites.com/api/public/menu')});expect(r.status).toBe(503);expect(r.headers.get('cache-control')).toBe('no-store');});
