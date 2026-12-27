import { FOOD_OFFER } from './offer';
import { readPublicCatalog } from './catalog.server';
const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Cache-Control': 'public, max-age=60' };
export function menuOptions() { return new Response(null, { status: 204, headers }); }
export async function handlePublicMenu(request: Request) {
  try {
    const catalog = await readPublicCatalog();
    const items = catalog.items.filter(i => i.active);
    const origin = new URL(request.url).origin;
    return Response.json({ currency: 'INR', updated_at: new Date().toISOString(), opening_hours: { opens: '07:30', closes: '19:30', timezone: 'Asia/Kolkata' }, delivery_pin: '173212', gst_percent: 5, service_charge: catalog.serviceCharge, offer: { ...FOOD_OFFER },
      items: items.filter(i => i.category !== 'Add-ons').map(i => ({ id: i.id, name: i.name, description: i.description, category: i.category, price: i.price, options: i.options, kcal: i.kcal, protein: i.protein, carbs: i.carbs, fat: i.fat, image_url: new URL(i.image, origin).href })),
      addons: items.filter(i => i.category === 'Add-ons').map(i => ({ id: i.id, name: i.name, price: i.price, protein: i.protein })),
    }, { headers });
  } catch { return Response.json({ error: 'Menu unavailable.' }, { status: 503, headers: { ...headers, 'Cache-Control': 'no-store' } }); }
}
