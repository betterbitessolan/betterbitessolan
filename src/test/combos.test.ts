import { describe, expect, it } from 'vitest';
import { COMBO_DEFINITIONS, COMBO_GROUPS, getComboItems } from '../lib/combos';
import type { MenuItem } from '../lib/menu';

const includedItems: MenuItem[] = [
  { id: 'protein-oats-bowl', name: 'Protein Oats Bowl', price: 200, category: 'Bowls', image: '/oats.jpg', description: '', kcal: 552, protein: 33, carbs: 58, fat: 22 },
  { id: 'banana-pb-rice-cake', name: 'Banana Peanut Butter Rice Cake', price: 130, category: 'Rice cakes', image: '/banana.jpg', description: '', kcal: 383, protein: 12, carbs: 43, fat: 20 },
  { id: 'overnight-oats', name: 'Overnight Oats', price: 150, category: 'Bowls', image: '/overnight.jpg', description: '', kcal: 439, protein: 14, carbs: 69, fat: 13 },
  { id: 'layered-pb-rice-cake', name: 'Layered Peanut Butter Rice Cake', price: 100, category: 'Rice cakes', image: '/layered.jpg', description: '', kcal: 330, protein: 11, carbs: 29, fat: 20 },
  { id: 'veg-corn-burst-wrap', name: 'Veg & Corn Burst Wrap', price: 130, category: 'Wraps', image: '/corn-wrap.jpg', description: '', kcal: 360, protein: 11, carbs: 50, fat: 12 },
  { id: 'paneer-crunch-wrap', name: 'Paneer Crunch Wrap', price: 160, category: 'Wraps', image: '/paneer-wrap.jpg', description: '', kcal: 430, protein: 20, carbs: 42, fat: 20 },
  { id: 'choc-protein-pb-rice-cake', name: 'Chocolate Protein Peanut Butter Rice Cake', price: 150, category: 'Rice cakes', image: '/choc.jpg', description: '', kcal: 428, protein: 19, carbs: 44, fat: 20 },
];
const comboRows: MenuItem[] = COMBO_DEFINITIONS.map(combo => ({ ...combo, category: 'Combos', image: '/combo.jpg', description: '' }));
const combos = getComboItems([...includedItems, ...comboRows]);

describe('homepage combos', () => {
  it('calculates Morning Power Combo nutrition, original price and savings from its two items', () => {
    expect(combos.find(combo => combo.id === 'morning-power-combo')).toMatchObject({ price: 299, originalPrice: 330, kcal: 935, protein: 45, carbs: 101, fat: 42, comboGroup: 'Breakfast', description: 'Protein Oats Bowl + Banana Peanut Butter Rice Cake' });
  });
  it('calculates Light Start Combo nutrition, original price and savings from its two items', () => {
    expect(combos.find(combo => combo.id === 'light-start-combo')).toMatchObject({ price: 225, originalPrice: 250, kcal: 769, protein: 25, carbs: 98, fat: 33, comboGroup: 'Breakfast', description: 'Overnight Oats + Layered Peanut Butter Rice Cake' });
  });
  it('calculates Snack Duo nutrition, original price and savings from its two items', () => {
    expect(combos.find(combo => combo.id === 'snack-duo')).toMatchObject({ price: 205, originalPrice: 230, kcal: 690, protein: 22, carbs: 79, fat: 32, comboGroup: 'Snacking', description: 'Veg & Corn Burst Wrap + Layered Peanut Butter Rice Cake' });
  });
  it('calculates Paneer Crunch Snack Box nutrition, original price and savings from its two items', () => {
    expect(combos.find(combo => combo.id === 'paneer-crunch-snack-box')).toMatchObject({ price: 279, originalPrice: 310, kcal: 858, protein: 39, carbs: 86, fat: 40, comboGroup: 'Snacking', description: 'Paneer Crunch Wrap + Chocolate Protein Peanut Butter Rice Cake' });
  });
  it('contains exactly four combos under the requested two labels', () => {
    expect(combos).toHaveLength(4);
    expect(COMBO_GROUPS).toEqual(['Breakfast', 'Snacking']);
    expect(combos.map(combo => combo.originalPrice - combo.price)).toEqual([31, 25, 25, 31]);
  });
  it('omits a combo if any included item is unavailable', () => {
    expect(getComboItems(comboRows)).toEqual([]);
  });
});
