import type { MenuItem } from './menu';

export const COMBO_GROUPS = ['Breakfast', 'Snacking'] as const;
export type ComboGroup = (typeof COMBO_GROUPS)[number];

export interface ComboItem extends MenuItem {
  category: 'Combos';
  comboGroup: ComboGroup;
  includedItemIds: string[];
  originalPrice: number;
}

export const COMBO_DEFINITIONS = [
  { id: 'morning-power-combo', name: 'Morning Power Combo', price: 299, comboGroup: 'Breakfast', includedItemIds: ['protein-oats-bowl', 'banana-pb-rice-cake'] },
  { id: 'light-start-combo', name: 'Light Start Combo', price: 225, comboGroup: 'Breakfast', includedItemIds: ['overnight-oats', 'layered-pb-rice-cake'] },
  { id: 'snack-duo', name: 'Snack Duo', price: 205, comboGroup: 'Snacking', includedItemIds: ['veg-corn-burst-wrap', 'layered-pb-rice-cake'] },
  { id: 'paneer-crunch-snack-box', name: 'Paneer Crunch Snack Box', price: 279, comboGroup: 'Snacking', includedItemIds: ['paneer-crunch-wrap', 'choc-protein-pb-rice-cake'] },
] as const satisfies ReadonlyArray<Pick<ComboItem, 'id' | 'name' | 'price' | 'comboGroup' | 'includedItemIds'>>;

function nutritionTotal(items: MenuItem[], field: 'kcal' | 'protein' | 'carbs' | 'fat') {
  return items.reduce((sum, item) => sum + (item[field] ?? 0), 0);
}

export function getComboItems(menu: MenuItem[]): ComboItem[] {
  return COMBO_DEFINITIONS.flatMap(definition => {
    const combo = menu.find(item => item.id === definition.id);
    const included = definition.includedItemIds.map(id => menu.find(item => item.id === id));
    if (!combo || included.some(item => !item)) return [];
    const includedItems = included.filter((item): item is MenuItem => Boolean(item));
    return [{
      ...combo,
      category: 'Combos' as const,
      description: includedItems.map(item => item.name).join(' + '),
      image: includedItems[0]?.image ?? combo.image,
      originalPrice: includedItems.reduce((sum, item) => sum + item.price, 0),
      kcal: nutritionTotal(includedItems, 'kcal'),
      protein: nutritionTotal(includedItems, 'protein'),
      carbs: nutritionTotal(includedItems, 'carbs'),
      fat: nutritionTotal(includedItems, 'fat'),
      comboGroup: definition.comboGroup,
      includedItemIds: [...definition.includedItemIds],
    }];
  });
}
