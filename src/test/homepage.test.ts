import { describe, expect, it } from 'vitest';
import { getLaunchItems, isLaunchItem, ORDER_CHANNELS, RESTAURANT_SCHEMA } from '../lib/homepage';
import { NEW_MENU_ITEMS } from '../lib/menu';

describe('homepage ordering additions', () => {
  it('keeps the correct WhatsApp number and existing prefilled message', () => {
    const channel = ORDER_CHANNELS.find(item => item.name === 'WhatsApp');
    const url = new URL(channel?.href ?? 'https://invalid.example');
    expect(url.pathname).toBe('/917018614926');
    expect(url.searchParams.get('text')).toBe('Hi Better Bites! I would like to place an order.');
  });
  it('selects the five launches using current catalog prices and availability', () => {
    const live = NEW_MENU_ITEMS.map(item => ({ ...item, price: 321 }));
    expect(getLaunchItems(live)).toHaveLength(5);
    expect(getLaunchItems(live).every(item => item.price === 321)).toBe(true);
    expect(getLaunchItems(live.slice(1))).toHaveLength(4);
    expect(getLaunchItems([])).toEqual([]);
  });
  it('limits launch badges to the five specified new items', () => {
    for (const id of ['jumbo-organic-avocado-sandwich', 'jumbo-paneer-crunch-sandwich', 'jumbo-veg-corn-delight-sandwich', 'paneer-crunch-wrap', 'veg-corn-burst-wrap']) {
      expect(isLaunchItem(id)).toBe(true);
    }
    expect(isLaunchItem('protein-fruit-bowl')).toBe(false);
  });
  it('declares the restaurant menu suitable for a vegetarian diet', () => {
    expect(RESTAURANT_SCHEMA.suitableForDiet).toBe('https://schema.org/VegetarianDiet');
  });
});