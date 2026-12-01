import { createContext, useContext, type ReactNode } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { MenuItem, AddOn } from './menu';
import type { Database } from '@/integrations/supabase/types';

type CatalogPayload = { items: Database['public']['Tables']['menu_items']['Row'][]; serviceCharge: number };
async function fetchCatalog(): Promise<CatalogPayload> {
  const response = await fetch('/api/public/catalog', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Menu unavailable. Please try again.');
  return await response.json() as CatalogPayload;
}

export const catalogOptions = queryOptions({ queryKey: ['catalog'], queryFn: fetchCatalog, staleTime: 60_000 });
type Catalog = { menu: MenuItem[]; addons: AddOn[]; serviceCharge: number };
const CatalogContext = createContext<Catalog | null>(null);
export function CatalogProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(catalogOptions);
  const menu = data.items.filter(i => i.category !== 'Add-ons').map(i => ({ ...i, category: i.category as MenuItem['category'], options: i.options.length ? i.options : undefined }));
  return <CatalogContext.Provider value={{ menu, addons: data.items.filter(i => i.category === 'Add-ons'), serviceCharge: data.serviceCharge }}>{children}</CatalogContext.Provider>;
}
export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('Catalog provider missing');
  return context;
}