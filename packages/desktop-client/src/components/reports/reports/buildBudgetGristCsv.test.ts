import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { describe, expect, it } from 'vitest';

import {
  budgetGristRowsToCsv,
  buildBudgetGristRows,
  getGristDumpMonths,
  monthCellsToAmounts,
} from './buildBudgetGristCsv';

const groups: CategoryGroupEntity[] = [
  {
    id: 'food',
    name: 'Food, drinks',
    categories: [
      {
        id: 'groceries',
        name: 'Groceries "weekly"',
        group: 'food',
      },
    ],
  },
  {
    id: 'income',
    name: 'Income',
    is_income: true,
    categories: [
      {
        id: 'salary',
        name: 'Salary',
        group: 'income',
        is_income: true,
      },
    ],
  },
  {
    id: 'gone',
    name: 'Deleted',
    tombstone: true,
    categories: [
      {
        id: 'old',
        name: 'Old',
        group: 'gone',
      },
    ],
  },
];

describe('getGristDumpMonths', () => {
  it('keeps the last 24 months up to the current month', () => {
    expect(getGristDumpMonths('2020-01', '2026-12', '2026-08', 24)).toEqual(
      expect.arrayContaining(['2024-09', '2026-08']),
    );
    expect(getGristDumpMonths('2020-01', '2026-12', '2026-08', 24)[0]).toBe(
      '2024-09',
    );
    expect(
      getGristDumpMonths('2020-01', '2026-12', '2026-08', 24),
    ).toHaveLength(24);
  });

  it('does not start before budget bounds', () => {
    expect(getGristDumpMonths('2026-06', '2026-08', '2026-08', 24)).toEqual([
      '2026-06',
      '2026-07',
      '2026-08',
    ]);
  });

  it('stops at the earlier of bounds end and the current month', () => {
    expect(getGristDumpMonths('2026-01', '2026-04', '2026-08', 24)).toEqual([
      '2026-01',
      '2026-02',
      '2026-03',
      '2026-04',
    ]);
  });
});

describe('monthCellsToAmounts', () => {
  it('reads unresolved cell names and coerces empty values to zero', () => {
    const amounts = monthCellsToAmounts([
      { name: 'budget202601!budget-groceries', value: 5000 },
      { name: 'sum-amount-groceries', value: '' },
      { name: 'budget202601!leftover-groceries', value: -1200 },
    ]);

    expect(amounts.get('budget-groceries')).toBe(5000);
    expect(amounts.get('sum-amount-groceries')).toBe(0);
    expect(amounts.get('leftover-groceries')).toBe(-1200);
  });
});

describe('buildBudgetGristRows', () => {
  it('builds one row per live category and month', () => {
    const rows = buildBudgetGristRows(groups, ['2026-01'], {
      '2026-01': [
        { name: 'budget202601!budget-groceries', value: 1234 },
        { name: 'budget202601!sum-amount-groceries', value: -800 },
        { name: 'budget202601!leftover-groceries', value: 434 },
        { name: 'budget202601!sum-amount-salary', value: 250000 },
      ],
    });

    expect(rows).toEqual([
      {
        groupName: 'Food, drinks',
        categoryName: 'Groceries "weekly"',
        isIncome: false,
        hidden: false,
        month: '2026-01',
        budgeted: 12.34,
        spent: -8,
        balance: 4.34,
      },
      {
        groupName: 'Income',
        categoryName: 'Salary',
        isIncome: true,
        hidden: false,
        month: '2026-01',
        budgeted: 0,
        spent: 2500,
        balance: 0,
      },
    ]);
  });
});

describe('budgetGristRowsToCsv', () => {
  it('escapes commas and quotes in category names', () => {
    const csv = budgetGristRowsToCsv([
      {
        groupName: 'Food, drinks',
        categoryName: 'Groceries "weekly"',
        isIncome: false,
        hidden: true,
        month: '2026-01',
        budgeted: 12.34,
        spent: -8,
        balance: 4.34,
      },
    ]);

    expect(csv).toBe(
      [
        'Category Group,Category,Income,Hidden,Month,Budgeted,Spent,Balance',
        '"Food, drinks","Groceries ""weekly""",FALSE,TRUE,2026-01,12.34,-8,4.34',
      ].join('\n'),
    );
  });
});
