export const BUDGET_VIEW_MODES = ['spreadsheet', 'available'] as const;

export type BudgetViewMode = (typeof BUDGET_VIEW_MODES)[number];

const SPREADSHEET_MONTH_COLUMN_WIDTH = 500;
const AVAILABLE_MONTH_COLUMN_WIDTH = 280;

export function parseBudgetViewMode(value: unknown): BudgetViewMode {
  if (value === 'available') {
    return 'available';
  }

  return 'spreadsheet';
}

export function getBudgetMonthsToShow(
  viewMode: BudgetViewMode,
  requestedMonths: number,
): number {
  if (viewMode === 'available') {
    return 1;
  }

  return requestedMonths;
}

export function getBudgetMonthColumnWidth(viewMode: BudgetViewMode): number {
  if (viewMode === 'available') {
    return AVAILABLE_MONTH_COLUMN_WIDTH;
  }

  return SPREADSHEET_MONTH_COLUMN_WIDTH;
}

export function fillsBudgetPage(viewMode: BudgetViewMode): boolean {
  return viewMode === 'spreadsheet';
}

export function getBudgetTableMaxWidth(
  viewMode: BudgetViewMode,
  categoryWidth: number,
  numMonths: number,
): number | undefined {
  if (fillsBudgetPage(viewMode)) {
    return undefined;
  }

  return categoryWidth + getBudgetMonthColumnWidth(viewMode) * numMonths;
}

export function getAvailableStartMonth(
  currentMonth: string,
  bounds: { start: string; end: string },
): string {
  if (currentMonth < bounds.start) {
    return bounds.start;
  }

  if (currentMonth > bounds.end) {
    return bounds.end;
  }

  return currentMonth;
}
