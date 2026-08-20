import * as monthUtils from '@actual-app/core/shared/months';
import { integerToAmount } from '@actual-app/core/shared/util';
import type { CategoryGroupEntity } from '@actual-app/core/types/models';

export type BudgetMonthCell = {
  name: string;
  value: unknown;
};

export type BudgetGristRow = {
  groupName: string;
  categoryName: string;
  isIncome: boolean;
  hidden: boolean;
  month: string;
  budgeted: number;
  spent: number;
  balance: number;
};

export function getGristDumpMonths(
  boundsStart: string,
  boundsEnd: string,
  currentMonth: string,
  monthCount = 24,
): string[] {
  const latest = boundsEnd < currentMonth ? boundsEnd : currentMonth;
  const earliestWanted = monthUtils.subMonths(latest, monthCount - 1);
  const start = boundsStart > earliestWanted ? boundsStart : earliestWanted;
  const end = latest;

  if (start > end) {
    return [];
  }

  return monthUtils.rangeInclusive(start, end);
}

export function monthCellsToAmounts(
  cells: readonly BudgetMonthCell[],
): Map<string, number> {
  const amounts = new Map<string, number>();

  for (const cell of cells) {
    const key = cellKey(cell.name);
    amounts.set(key, toIntegerAmount(cell.value));
  }

  return amounts;
}

export function buildBudgetGristRows(
  groups: readonly CategoryGroupEntity[],
  months: readonly string[],
  cellsByMonth: Readonly<Record<string, readonly BudgetMonthCell[]>>,
): BudgetGristRow[] {
  const rows: BudgetGristRow[] = [];

  for (const month of months) {
    const amounts = monthCellsToAmounts(cellsByMonth[month] ?? []);

    for (const group of groups) {
      if (group.tombstone) {
        continue;
      }

      for (const category of group.categories ?? []) {
        if (category.tombstone) {
          continue;
        }

        const isIncome = Boolean(group.is_income || category.is_income);
        rows.push({
          groupName: group.name,
          categoryName: category.name,
          isIncome,
          hidden: Boolean(group.hidden || category.hidden),
          month,
          budgeted: integerToAmount(amounts.get(`budget-${category.id}`) ?? 0),
          spent: integerToAmount(amounts.get(`sum-amount-${category.id}`) ?? 0),
          balance: integerToAmount(amounts.get(`leftover-${category.id}`) ?? 0),
        });
      }
    }
  }

  return rows;
}

export function budgetGristRowsToCsv(rows: readonly BudgetGristRow[]): string {
  const header = [
    'Category Group',
    'Category',
    'Income',
    'Hidden',
    'Month',
    'Budgeted',
    'Spent',
    'Balance',
  ];

  const lines = [header.join(',')];

  for (const row of rows) {
    lines.push(
      [
        csvField(row.groupName),
        csvField(row.categoryName),
        row.isIncome ? 'TRUE' : 'FALSE',
        row.hidden ? 'TRUE' : 'FALSE',
        csvField(row.month),
        csvField(row.budgeted),
        csvField(row.spent),
        csvField(row.balance),
      ].join(','),
    );
  }

  return lines.join('\n');
}

function cellKey(resolvedName: string): string {
  const idx = resolvedName.indexOf('!');
  return idx === -1 ? resolvedName : resolvedName.slice(idx + 1);
}

function toIntegerAmount(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return 0;
}

function csvField(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}
