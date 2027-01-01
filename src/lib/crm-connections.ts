import { dashboardCutoff, type DashboardRange } from './admin-dashboard';

export function crmDashboardDates(range: DashboardRange, now = new Date()) {
  const indiaDate = (date: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  return { from: indiaDate(new Date(dashboardCutoff(range, now))), to: indiaDate(now), page: 0 };
}

const aliases: Record<string, string> = {
  'muesli-bowl': 'muesli', 'choc-protein-pb-rice-cake': 'choc-pb',
  'banana-pb-rice-cake': 'banana-pb-ricecake', 'layered-pb-rice-cake': 'layered-pb',
  'choc-protein-pb-sandwich': 'choc-pb-sandwich', 'triple-layer-pb-sandwich': 'triple-pb-sandwich',
  'organic-veg-sub-15': 'sub-veg-15', 'organic-veg-sub-30': 'sub-veg-30',
  'sauteed-paneer-sub-15': 'sub-paneer-15', 'sauteed-paneer-sub-30': 'sub-paneer-30',
  'extra-pb': 'addon-pb', 'extra-fruits': 'addon-fruits', 'extra-muesli': 'addon-muesli',
  'nuts-seeds': 'addon-nuts', chia: 'addon-chia', honey: 'addon-honey', 'toasted-bread': 'addon-toast',
  'additional-strawberry': 'addon-straw', 'additional-blueberry': 'addon-blue',
};
const normalizedName = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/peanut butter/g, 'pb').replace(/blue berry/g, 'blueberry').replace(/[^a-z0-9]/g, '');

// Exact IDs/approved aliases first; only unique normalized names may match otherwise.
export function crmMatch<T extends { id: string; name: string }>(live: { id: string; name: string }, reference: T[]): T | undefined {
  const exact = reference.find(item => item.id === (aliases[live.id] ?? live.id));
  if (exact) return exact;
  const matches = reference.filter(item => normalizedName(item.name) === normalizedName(live.name));
  return matches.length === 1 ? matches[0] : undefined;
}