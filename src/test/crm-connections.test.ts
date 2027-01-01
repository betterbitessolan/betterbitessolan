import { describe, expect, it } from 'vitest';
import { crmDashboardDates, crmMatch } from '@/lib/crm-connections';

describe('CRM dashboard and menu connections', () => {
  it('uses the same India-day date ranges as the order dashboard', () => {
    const now = new Date('2027-01-01T20:00:00Z');
    expect(crmDashboardDates('today', now)).toEqual({ from: '2027-01-02', to: '2027-01-02', page: 0 });
    expect(crmDashboardDates('7days', now).from).toBe('2026-12-27');
    expect(crmDashboardDates('30days', now).from).toBe('2026-12-04');
  });
  it('connects abbreviated reference dishes without changing either price', () => {
    const live = { id: 'choc-protein-pb-sandwich', name: 'Chocolate Protein Peanut Butter Sandwich', price: 150 };
    const reference = { id: 'choc-pb-sandwich', name: 'Chocolate Protein PB Sandwich', price: 170 };
    expect(crmMatch(live, [reference])).toBe(reference);
    expect(live.price).toBe(150);
    expect(reference.price).toBe(170);
  });
  it('matches unique names but does not guess ambiguous or missing costing', () => {
    expect(crmMatch({ id: 'new-id', name: 'Additional Blue Berry' }, [{ id: 'addon-blue', name: 'Additional blueberry' }])?.id).toBe('addon-blue');
    expect(crmMatch({ id: 'new', name: 'Bowl' }, [{ id: 'a', name: 'Bowl' }, { id: 'b', name: 'Bowl' }])).toBeUndefined();
    expect(crmMatch({ id: 'new', name: 'New bowl' }, [])).toBeUndefined();
  });
});