import { createFileRoute } from '@tanstack/react-router';
import { MobileOrderEventSchema } from '@/lib/mobile-orders';

export const Route = createFileRoute('/api/mobile-orders')({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env['MOBILE_APP_SYNC_SECRET'];
        const { isValidMobileAuthorization, processMobileOrderEvent } = await import('@/lib/mobile-orders.server');
        if (!secret || !isValidMobileAuthorization(request.headers.get('authorization'), secret)) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
        }
        const parsed = MobileOrderEventSchema.safeParse(body);
        if (!parsed.success) return Response.json({ error: 'Invalid mobile order event.' }, { status: 400 });

        try {
          const result = await processMobileOrderEvent(parsed.data);
          if (result.kind === 'created') return Response.json({ website_order_id: result.id });
          if (!result.found) return Response.json({ error: 'Order not found.' }, { status: 404 });
          return Response.json({ ok: true });
        } catch (error) {
          console.error('Mobile order sync failed', error instanceof Error ? error.message : 'Unknown error');
          return Response.json({ error: 'Could not process the mobile order event.' }, { status: 500 });
        }
      },
    },
  },
});
