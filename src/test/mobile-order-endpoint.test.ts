import { afterEach, describe, expect, it, vi } from 'vitest';
import { Route } from '../routes/api/public/mobile-orders';

const { processEvent } = vi.hoisted(() => ({ processEvent: vi.fn() }));
vi.mock('../lib/mobile-orders.server', () => ({
  isValidMobileAuthorization: (header: string | null, secret: string) => header === `Bearer ${secret}`,
  processMobileOrderEvent: processEvent,
}));

const server = Route.options.server as {
  handlers: { POST: (context: { request: Request }) => Promise<Response> };
};
const post = (authorization?: string) => server.handlers.POST({ request: new Request('https://dailybetterbites.com/api/public/mobile-orders', {
  method: 'POST',
  headers: authorization ? { authorization, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' },
  body: JSON.stringify({ event: 'order.cancelled', app_order_id: 'endpoint-test-order', refund_needed: true }),
}) });

afterEach(() => { vi.unstubAllEnvs(); processEvent.mockReset(); });

describe('external mobile order receiving address', () => {
  it('rejects callers without the shared bearer credential before writing', async () => {
    vi.stubEnv('MOBILE_APP_SYNC_SECRET', 'test-only-credential');
    expect((await post()).status).toBe(401);
    expect((await post('Bearer wrong')).status).toBe(401);
    expect(processEvent).not.toHaveBeenCalled();
  });

  it('accepts a validated cancellation with the matching credential', async () => {
    vi.stubEnv('MOBILE_APP_SYNC_SECRET', 'test-only-credential');
    processEvent.mockResolvedValue({ kind: 'cancelled', found: true });
    const response = await post('Bearer test-only-credential');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(processEvent).toHaveBeenCalledWith({ event: 'order.cancelled', app_order_id: 'endpoint-test-order', refund_needed: true });
  });
});