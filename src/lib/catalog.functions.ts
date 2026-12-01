import { createServerFn } from '@tanstack/react-start';
import { readPublicCatalog } from './catalog.server';

export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => await readPublicCatalog());
