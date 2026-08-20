import { describe, expect, it } from 'vitest';

import { getFocusedBudgetMonth } from './getFocusedBudgetMonth';

describe('getFocusedBudgetMonth', () => {
  it('returns the current month when it is visible', () => {
    expect(getFocusedBudgetMonth('2026-07', 3, '2026-08')).toBe('2026-08');
  });

  it('returns the start month when the current month is before the visible range', () => {
    expect(getFocusedBudgetMonth('2026-09', 2, '2026-08')).toBe('2026-09');
  });

  it('returns the start month when the current month is after the visible range', () => {
    expect(getFocusedBudgetMonth('2026-01', 2, '2026-08')).toBe('2026-01');
  });

  it('returns the only visible month when a single month is shown', () => {
    expect(getFocusedBudgetMonth('2026-08', 1, '2026-08')).toBe('2026-08');
  });
});
