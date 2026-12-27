import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/public/menu')({
  staticData: { sitemap: false },
  server: { handlers: {
    GET: async ({ request }) => { const { handlePublicMenu } = await import('@/lib/public-menu.server'); return handlePublicMenu(request); },
    OPTIONS: async () => { const { menuOptions } = await import('@/lib/public-menu.server'); return menuOptions(); },
  } },
});
