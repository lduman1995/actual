import { useLocalPref } from '#hooks/useLocalPref';

import { parseBudgetViewMode } from './budgetViewMode';
import type { BudgetViewMode } from './budgetViewMode';

export function useBudgetViewMode() {
  const [pref, setPref] = useLocalPref('budget.viewMode');
  const viewMode = parseBudgetViewMode(pref);

  function setViewMode(next: BudgetViewMode) {
    setPref(next);
  }

  return [viewMode, setViewMode] as const;
}
