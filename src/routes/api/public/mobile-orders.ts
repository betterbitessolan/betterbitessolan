import { createFileRoute } from '@tanstack/react-router';
import { Route as mobileOrdersRoute } from '../mobile-orders';

// External callers use the public prefix; the shared handler still verifies
// the bearer credential before parsing or saving any order.
export const Route = createFileRoute('/api/public/mobile-orders')({
  staticData: { sitemap: false },
  server: mobileOrdersRoute.options.server,
});