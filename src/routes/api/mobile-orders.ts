import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/mobile-orders')({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleMobileOrderRequest } = await import('@/lib/mobile-order-handler.server');
        return handleMobileOrderRequest(request);
      },
    },
  },
});
