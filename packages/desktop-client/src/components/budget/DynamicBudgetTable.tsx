// @ts-strict-ignore
import React, { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useHotkeys } from 'react-hotkeys-hook';
import { AutoSizer } from 'react-virtualized-auto-sizer';

import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';

import { FeatureErrorFallback } from '#components/FeatureErrorFallback';
import { useFeatureFlag } from '#hooks/useFeatureFlag';
import { useGlobalPref } from '#hooks/useGlobalPref';

import { useBudgetMonthCount } from './BudgetMonthCountContext';
import { BudgetPageHeader } from './BudgetPageHeader';
import { BudgetStatusStrip } from './BudgetStatusStrip';
import { BudgetTable } from './BudgetTable';
import {
  fillsBudgetPage,
  getBudgetMonthsToShow,
  getBudgetTableMaxWidth,
} from './budgetViewMode';
import {
  CATEGORY_INSPECTOR_WIDTH,
  CategoryInspector,
} from './CategoryInspector';
import { toggleCategoryInspector } from './toggleCategoryInspector';
import type { CategoryInspectorTarget } from './toggleCategoryInspector';
import { useBudgetViewMode } from './useBudgetViewMode';

function getNumPossibleMonths(width: number, categoryWidth: number) {
  const estimatedTableWidth = width - categoryWidth;

  if (estimatedTableWidth < 500) {
    return 1;
  } else if (estimatedTableWidth < 750) {
    return 2;
  } else if (estimatedTableWidth < 1000) {
    return 3;
  } else if (estimatedTableWidth < 1250) {
    return 4;
  } else if (estimatedTableWidth < 1500) {
    return 5;
  }

  return 6;
}

type DynamicBudgetTableProps = {
  width: number;
  height: number;
} & AutoSizingBudgetTableProps;

const DynamicBudgetTable = ({
  type,
  width,
  height,
  prewarmStartMonth,
  startMonth,
  maxMonths = 3,
  monthBounds,
  onMonthSelect,
  onBudgetAction,
  onShowActivity,
  ...props
}: DynamicBudgetTableProps) => {
  const { setDisplayMax } = useBudgetMonthCount();
  const [categoryExpandedStatePref] = useGlobalPref('categoryExpandedState');
  const isGoalTemplatesEnabled = useFeatureFlag('goalTemplatesEnabled');
  const categoryExpandedState = categoryExpandedStatePref ?? 0;
  const [viewMode] = useBudgetViewMode();
  const [inspector, setInspector] = useState<CategoryInspectorTarget | null>(
    null,
  );

  const categoryWidth = 200 + 100 * categoryExpandedState;
  const tableAreaWidth = inspector ? width - CATEGORY_INSPECTOR_WIDTH : width;
  const numPossible = getNumPossibleMonths(tableAreaWidth, categoryWidth);
  const numMonths = getBudgetMonthsToShow(
    viewMode,
    Math.min(numPossible, maxMonths),
  );
  const fillPage = fillsBudgetPage(viewMode);
  const maxWidth = getBudgetTableMaxWidth(viewMode, categoryWidth, numMonths);

  useEffect(() => {
    setDisplayMax(numPossible);
  }, [setDisplayMax, numPossible]);

  function getValidMonth(month) {
    const start = monthBounds.start;
    const end = monthUtils.subMonths(monthBounds.end, numMonths - 1);

    if (month < start) {
      return start;
    } else if (month > end) {
      return end;
    }
    return month;
  }

  function _onMonthSelect(month) {
    onMonthSelect(getValidMonth(month), numMonths);
  }

  useHotkeys(
    'left',
    () => {
      _onMonthSelect(monthUtils.prevMonth(startMonth));
    },
    {
      preventDefault: true,
      scopes: ['app'],
      enabled: !fillPage,
    },
    [_onMonthSelect, startMonth, fillPage],
  );
  useHotkeys(
    'right',
    () => {
      _onMonthSelect(monthUtils.nextMonth(startMonth));
    },
    {
      preventDefault: true,
      scopes: ['app'],
      enabled: !fillPage,
    },
    [_onMonthSelect, startMonth, fillPage],
  );
  useHotkeys(
    'alt+left',
    () => {
      _onMonthSelect(monthUtils.prevMonth(startMonth));
    },
    {
      preventDefault: true,
      scopes: ['app'],
    },
    [_onMonthSelect, startMonth],
  );
  useHotkeys(
    'alt+right',
    () => {
      _onMonthSelect(monthUtils.nextMonth(startMonth));
    },
    {
      preventDefault: true,
      scopes: ['app'],
    },
    [_onMonthSelect, startMonth],
  );
  useHotkeys(
    '0',
    () => {
      _onMonthSelect(
        monthUtils.subMonths(
          monthUtils.currentMonth(),
          type === 'envelope'
            ? Math.floor((numMonths - 1) / 2)
            : numMonths === 2
              ? 1
              : Math.max(numMonths - 2, 0),
        ),
      );
    },
    {
      preventDefault: true,
      scopes: ['app'],
    },
    [_onMonthSelect, startMonth, numMonths],
  );
  useHotkeys(
    'shift+t',
    () => {
      onBudgetAction(startMonth, 'overwrite-goal-template', null);
    },
    {
      preventDefault: true,
      scopes: ['app'],
      enabled: isGoalTemplatesEnabled,
    },
    [onBudgetAction, startMonth, isGoalTemplatesEnabled],
  );

  useHotkeys(
    'esc',
    () => {
      setInspector(null);
    },
    {
      preventDefault: true,
      scopes: ['app'],
      enabled: inspector != null,
    },
    [inspector],
  );

  function handleShowActivity(id: string, month?: string) {
    if (month == null) {
      onShowActivity(id, month);
      return;
    }

    // Stay on the budget page; don't restore this click as a scroll jump later.
    sessionStorage.removeItem('budget-scroll-position');
    setInspector(current =>
      toggleCategoryInspector(current, { categoryId: id, month }),
    );
  }

  return (
    <View
      style={{
        width,
        height,
        flexDirection: 'row',
        opacity: width <= 0 || height <= 0 ? 0 : 1,
      }}
    >
      <View
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          alignItems: fillPage ? 'stretch' : 'center',
        }}
      >
        <View style={{ width: '100%', maxWidth, height: '100%' }}>
          <ErrorBoundary FallbackComponent={FeatureErrorFallback}>
            <BudgetPageHeader
              startMonth={prewarmStartMonth}
              numMonths={numMonths}
              monthBounds={monthBounds}
              onMonthSelect={_onMonthSelect}
            />
            <BudgetStatusStrip
              startMonth={startMonth}
              numMonths={numMonths}
              budgetType={type === 'tracking' ? 'tracking' : 'envelope'}
              onBudgetAction={onBudgetAction}
            />
            <BudgetTable
              type={type}
              prewarmStartMonth={prewarmStartMonth}
              startMonth={startMonth}
              numMonths={numMonths}
              monthBounds={monthBounds}
              onBudgetAction={onBudgetAction}
              onShowActivity={handleShowActivity}
              {...props}
            />
          </ErrorBoundary>
        </View>
      </View>
      {inspector && (
        <CategoryInspector
          categoryId={inspector.categoryId}
          month={inspector.month}
          onClose={() => setInspector(null)}
          onOpenInAccounts={() => {
            onShowActivity(inspector.categoryId, inspector.month);
          }}
        />
      )}
    </View>
  );
};

DynamicBudgetTable.displayName = 'DynamicBudgetTable';

type AutoSizingBudgetTableProps = Omit<
  ComponentProps<typeof BudgetTable>,
  'numMonths'
> & {
  maxMonths: number;
  onMonthSelect: (month: string, numMonths: number) => void;
};

export const AutoSizingBudgetTable = (props: AutoSizingBudgetTableProps) => {
  return (
    <AutoSizer
      renderProp={({ width = 0, height = 0 }) => {
        if (width === 0 || height === 0) {
          return null;
        }

        return <DynamicBudgetTable width={width} height={height} {...props} />;
      }}
    />
  );
};

AutoSizingBudgetTable.displayName = 'AutoSizingBudgetTable';
