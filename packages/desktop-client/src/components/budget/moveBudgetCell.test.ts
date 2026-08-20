import { describe, expect, it } from 'vitest';

import { getEditableBudgetCategoryIds, moveBudgetCell } from './moveBudgetCell';

const months = ['2026-07', '2026-08', '2026-09'];
const categoryIds = ['rent', 'groceries', 'fun'];

describe('getEditableBudgetCategoryIds', () => {
  const groups = [
    {
      id: 'usual',
      categories: [
        { id: 'rent' },
        { id: 'hidden-cat', hidden: true },
        { id: 'groceries' },
      ],
    },
    {
      id: 'hidden-group',
      hidden: true,
      categories: [{ id: 'old' }],
    },
    {
      id: 'income',
      categories: [{ id: 'salary', is_income: true }],
    },
  ];

  it('skips collapsed groups, hidden rows, and income by default', () => {
    expect(
      getEditableBudgetCategoryIds(groups, {
        collapsedGroupIds: [],
        showHiddenCategories: false,
        includeIncome: false,
      }),
    ).toEqual(['rent', 'groceries']);
  });

  it('includes hidden and income rows when asked', () => {
    expect(
      getEditableBudgetCategoryIds(groups, {
        collapsedGroupIds: [],
        showHiddenCategories: true,
        includeIncome: true,
      }),
    ).toEqual(['rent', 'hidden-cat', 'groceries', 'old', 'salary']);
  });

  it('omits categories in collapsed groups', () => {
    expect(
      getEditableBudgetCategoryIds(groups, {
        collapsedGroupIds: ['usual'],
        showHiddenCategories: false,
        includeIncome: false,
      }),
    ).toEqual([]);
  });
});

describe('moveBudgetCell', () => {
  it('moves up and down between categories', () => {
    expect(
      moveBudgetCell(
        { categoryId: 'groceries', month: '2026-08' },
        'down',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'fun', month: '2026-08' });

    expect(
      moveBudgetCell(
        { categoryId: 'groceries', month: '2026-08' },
        'up',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'rent', month: '2026-08' });
  });

  it('moves left and right between months', () => {
    expect(
      moveBudgetCell(
        { categoryId: 'rent', month: '2026-08' },
        'left',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'rent', month: '2026-07' });

    expect(
      moveBudgetCell(
        { categoryId: 'rent', month: '2026-08' },
        'right',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'rent', month: '2026-09' });
  });

  it('stays put at the edges', () => {
    expect(
      moveBudgetCell(
        { categoryId: 'rent', month: '2026-07' },
        'up',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'rent', month: '2026-07' });

    expect(
      moveBudgetCell(
        { categoryId: 'fun', month: '2026-09' },
        'right',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'fun', month: '2026-09' });
  });

  it('keeps the current cell when it is not on the grid', () => {
    expect(
      moveBudgetCell(
        { categoryId: 'missing', month: '2026-08' },
        'down',
        months,
        categoryIds,
      ),
    ).toEqual({ categoryId: 'missing', month: '2026-08' });
  });
});
