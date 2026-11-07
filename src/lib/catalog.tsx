import { createContext, useContext, type ReactNode } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getCatalog } from './catalog.functions';
import type { MenuItem, AddOn } from './menu';

export const catalogOptions = queryOptions({ queryKey: ['catalog'], queryFn: () => getCatalog(), staleTime: 0 });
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