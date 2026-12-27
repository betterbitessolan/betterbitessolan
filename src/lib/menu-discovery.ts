import type { MenuItem } from './menu';
export const GOALS = [ { id: 'muscle', label: 'Build muscle', rule: '20g+ protein' }, { id: 'light', label: 'Keep it light', rule: '400 kcal or less' }, { id: 'budget', label: '₹150 or less', rule: '₹150 or less' }, { id: 'fill', label: 'Fill me up', rule: '500+ kcal' } ] as const;
export function matchesGoal(item: MenuItem, goal: string) {
  if (goal === 'muscle') return item.protein != null && item.protein >= 20;
  if (goal === 'light') return item.kcal != null && item.kcal <= 400;
  if (goal === 'budget') return item.price <= 150;
  if (goal === 'fill') return item.kcal != null && item.kcal >= 500;
  return true;
}
export function sortMenu(items: MenuItem[], sort: string) {
  return [...items].sort((a,b) => sort === 'protein' ? (b.protein ?? -1) - (a.protein ?? -1) : sort === 'calories' ? (a.kcal ?? Infinity) - (b.kcal ?? Infinity) : sort === 'price' ? a.price - b.price : 0);
}
export function heroItem(menu: MenuItem[]) { return menu.find(i => i.id === 'choc-protein-pb-sandwich') ?? sortMenu(menu, 'protein')[0]; }
