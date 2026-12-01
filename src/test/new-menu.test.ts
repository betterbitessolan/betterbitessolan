import { describe, expect, it } from 'vitest';
import { NEW_MENU_ITEMS } from '../lib/menu';

describe('new vegetarian menu items', () => {
  it.each([
    ['jumbo-organic-avocado-sandwich', 240, 'Sandwiches'],
    ['jumbo-paneer-crunch-sandwich', 200, 'Sandwiches'],
    ['jumbo-veg-corn-delight-sandwich', 200, 'Sandwiches'],
    ['paneer-crunch-wrap', 160, 'Wraps'],
    ['veg-corn-burst-wrap', 130, 'Wraps'],
  ])('%s has the requested price and category', (id, price, category) => {
    const item = NEW_MENU_ITEMS.find(entry => entry.id === id);
    expect(item).toBeDefined();
    expect(item?.price).toBe(price);
    expect(item?.category).toBe(category);
  });

  it('contains exactly five items with no invented nutrition', () => {
    expect(NEW_MENU_ITEMS).toHaveLength(5);
    for (const item of NEW_MENU_ITEMS) {
      expect(item.kcal ?? null).toBeNull();
      expect(item.protein ?? null).toBeNull();
      expect(item.carbs ?? null).toBeNull();
      expect(item.fat ?? null).toBeNull();
    }
  });
});