import { createServerFn } from '@tanstack/react-start';
export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => {
  const { readPublicCatalog } = await import('./catalog.server');
  return readPublicCatalog();
});
