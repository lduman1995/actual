import { describe, expect, it } from 'vitest';

import {
  getAvailableStartMonth,
  getBudgetMonthColumnWidth,
  getBudgetMonthsToShow,
  parseBudgetViewMode,
} from './budgetViewMode';

describe('parseBudgetViewMode', () => {
  it('defaults to spreadsheet', () => {
    expect(parseBudgetViewMode(undefined)).toBe('spreadsheet');
    expect(parseBudgetViewMode('spreadsheet')).toBe('spreadsheet');
    expect(parseBudgetViewMode('nope')).toBe('spreadsheet');
  });

  it('accepts available', () => {
    expect(parseBudgetViewMode('available')).toBe('available');
  });
});

describe('getBudgetMonthsToShow', () => {
  it('keeps the requested month count in spreadsheet mode', () => {
    expect(getBudgetMonthsToShow('spreadsheet', 3)).toBe(3);
  });

  it('forces a single month in available mode', () => {
    expect(getBudgetMonthsToShow('available', 3)).toBe(1);
  });
});

describe('getBudgetMonthColumnWidth', () => {
  it('uses a narrower column in available mode', () => {
    expect(getBudgetMonthColumnWidth('available')).toBeLessThan(
      getBudgetMonthColumnWidth('spreadsheet'),
    );
  });
});

describe('getAvailableStartMonth', () => {
  it('uses the current month when it is inside the budget bounds', () => {
    expect(
      getAvailableStartMonth('2026-08', { start: '2024-01', end: '2026-12' }),
    ).toBe('2026-08');
  });

  it('clamps to the budget bounds', () => {
    expect(
      getAvailableStartMonth('2023-01', { start: '2024-01', end: '2026-12' }),
    ).toBe('2024-01');
    expect(
      getAvailableStartMonth('2027-01', { start: '2024-01', end: '2026-12' }),
    ).toBe('2026-12');
  });
});
