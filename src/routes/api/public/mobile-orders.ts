import { createFileRoute } from '@tanstack/react-router';

// External callers use the public prefix; the shared handler still verifies
// the bearer credential before parsing or saving any order.
export const Route = createFileRoute('/api/public/mobile-orders')({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleMobileOrderStatus } = await import('@/lib/mobile-order-handler.server');
        return handleMobileOrderStatus(request);
      },
      POST: async ({ request }) => {
        const { handleMobileOrderRequest } = await import('@/lib/mobile-order-handler.server');
        return handleMobileOrderRequest(request);
      },
    },
  },
});