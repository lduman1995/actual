import { describe, expect, it } from 'vitest';

import { getCategoryMonthFilter } from './getCategoryMonthFilter';

describe('getCategoryMonthFilter', () => {
  it('filters transactions to a category and month', () => {
    expect(getCategoryMonthFilter('food', '2026-08')).toEqual({
      category: 'food',
      date: { $transform: '$month', $eq: '2026-08' },
    });
  });
});
