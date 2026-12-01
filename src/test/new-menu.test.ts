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

  it('contains exactly five items', () => {
    expect(NEW_MENU_ITEMS).toHaveLength(5);
  });

  it.each([
    ['jumbo-organic-avocado-sandwich', 460, 13, 52, 22],
    ['jumbo-paneer-crunch-sandwich', 540, 26, 48, 27],
    ['jumbo-veg-corn-delight-sandwich', 460, 15, 62, 17],
    ['paneer-crunch-wrap', 430, 20, 42, 20],
    ['veg-corn-burst-wrap', 360, 11, 50, 12],
  ])('%s has the requested approximate nutrition', (id, kcal, protein, carbs, fat) => {
    const item = NEW_MENU_ITEMS.find(entry => entry.id === id);
    expect(item?.kcal).toBe(kcal);
    expect(item?.protein).toBe(protein);
    expect(item?.carbs).toBe(carbs);
    expect(item?.fat).toBe(fat);
  });
});