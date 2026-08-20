import * as monthUtils from '@actual-app/core/shared/months';

export function getFocusedBudgetMonth(
  startMonth: string,
  numMonths: number,
  currentMonth: string,
): string {
  const lastVisibleMonth = monthUtils.addMonths(startMonth, numMonths - 1);
  const visibleMonths = monthUtils.rangeInclusive(startMonth, lastVisibleMonth);

  if (visibleMonths.includes(currentMonth)) {
    return currentMonth;
  }

  return startMonth;
}
