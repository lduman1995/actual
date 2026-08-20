import React, { useCallback, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';
import { groupById } from '@actual-app/core/shared/util';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { useCategories } from '#hooks/useCategories';
import { useFormat } from '#hooks/useFormat';
import { useLocale } from '#hooks/useLocale';
import { useNavigate } from '#hooks/useNavigate';
import { useOverspentCategories } from '#hooks/useOverspentCategories';
import { SheetNameProvider } from '#hooks/useSheetName';
import { useSheetValue } from '#hooks/useSheetValue';
import { useUndo } from '#hooks/useUndo';
import { pushModal } from '#modals/modalsSlice';
import { useDispatch } from '#redux';
import {
  envelopeBudget,
  uncategorizedBalance,
  uncategorizedCount,
} from '#spreadsheet/bindings';

import { useEnvelopeSheetValue } from './envelope/EnvelopeBudgetComponents';
import { getFocusedBudgetMonth } from './getFocusedBudgetMonth';
import { getScrollbarWidth } from './util';

type BudgetType = 'envelope' | 'tracking';

type BudgetStatusStripProps = {
  startMonth: string;
  numMonths: number;
  budgetType: BudgetType;
  onBudgetAction: (month: string, action: string, arg?: unknown) => void;
};

export function BudgetStatusStrip({
  startMonth,
  numMonths,
  budgetType,
  onBudgetAction,
}: BudgetStatusStripProps) {
  const currentMonth = monthUtils.currentMonth();
  const month = getFocusedBudgetMonth(startMonth, numMonths, currentMonth);

  return (
    <SheetNameProvider name={monthUtils.sheetForMonth(month)}>
      <BudgetStatusStripInner
        month={month}
        showMonthLabel={numMonths > 1}
        budgetType={budgetType}
        onBudgetAction={onBudgetAction}
      />
    </SheetNameProvider>
  );
}

type BudgetStatusStripInnerProps = {
  month: string;
  showMonthLabel: boolean;
  budgetType: BudgetType;
  onBudgetAction: (month: string, action: string, arg?: unknown) => void;
};

function BudgetStatusStripInner({
  month,
  showMonthLabel,
  budgetType,
  onBudgetAction,
}: BudgetStatusStripInnerProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useFormat();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showUndoNotification } = useUndo();

  const {
    data: { list: categories, grouped: categoryGroups } = {
      list: [],
      grouped: [],
    },
  } = useCategories();
  const categoriesById = useMemo(() => groupById(categories), [categories]);

  const toBudgetAmount = useEnvelopeSheetValue({
    name: envelopeBudget.toBudget,
    value: 0,
  });
  const uncategorizedAmountCount = useSheetValue(uncategorizedCount()) ?? 0;
  const uncategorizedTotal = useSheetValue(uncategorizedBalance()) ?? 0;

  const {
    categories: overspentCategories,
    amountsByCategory,
    totalAmount: totalOverspending,
  } = useOverspentCategories({ month });

  const amountsByCategoryRef = useRef(amountsByCategory);
  amountsByCategoryRef.current = amountsByCategory;

  const categoryGroupsToShow = useMemo(
    () =>
      categoryGroups
        .filter(group => overspentCategories.some(c => c.group === group.id))
        .map(group => ({
          ...group,
          categories: overspentCategories.filter(c => c.group === group.id),
        })),
    [categoryGroups, overspentCategories],
  );

  const overbudgetedAmount =
    budgetType === 'envelope' &&
    typeof toBudgetAmount === 'number' &&
    toBudgetAmount < 0
      ? toBudgetAmount
      : null;

  const overspent =
    overspentCategories.length > 0
      ? {
          count: overspentCategories.length,
          total: totalOverspending,
        }
      : null;

  const uncategorized =
    uncategorizedAmountCount > 0
      ? {
          count: uncategorizedAmountCount,
          total: uncategorizedTotal,
        }
      : null;

  const onCoverOverbudgeted = useCallback(() => {
    dispatch(
      pushModal({
        modal: {
          name: 'cover',
          options: {
            title: t('Cover overbudgeted'),
            month,
            amount: toBudgetAmount,
            showToBeBudgeted: false,
            onSubmit: (amount, categoryId) => {
              onBudgetAction(month, 'cover-overbudgeted', {
                category: categoryId,
                amount,
                currencyCode: format.currency.code,
              });
              showUndoNotification({
                message: t('Covered overbudgeted from {{categoryName}}', {
                  categoryName: categoriesById[categoryId]?.name ?? categoryId,
                }),
              });
            },
          },
        },
      }),
    );
  }, [
    categoriesById,
    dispatch,
    format.currency.code,
    month,
    onBudgetAction,
    showUndoNotification,
    t,
    toBudgetAmount,
  ]);

  const onOpenCoverCategoryModal = useCallback(
    (categoryId: string) => {
      const category = categoriesById[categoryId];
      if (!category) {
        return;
      }

      dispatch(
        pushModal({
          modal: {
            name: 'cover',
            options: {
              title: category.name,
              month,
              amount: amountsByCategoryRef.current.get(category.id),
              categoryId: category.id,
              onSubmit: (amount, fromCategoryId) => {
                onBudgetAction(month, 'cover-overspending', {
                  to: category.id,
                  from: fromCategoryId,
                  amount,
                  currencyCode: format.currency.code,
                });
                showUndoNotification({
                  message: t(
                    'Covered {{toCategoryName}} overspending from {{fromCategoryName}}.',
                    {
                      toCategoryName: category.name,
                      fromCategoryName:
                        fromCategoryId === 'to-budget'
                          ? t('To Budget')
                          : (categoriesById[fromCategoryId]?.name ??
                            fromCategoryId),
                    },
                  ),
                });
              },
            },
          },
        }),
      );
    },
    [
      categoriesById,
      dispatch,
      format.currency.code,
      month,
      onBudgetAction,
      showUndoNotification,
      t,
    ],
  );

  const onOpenOverspent = useCallback(() => {
    if (budgetType === 'envelope' && overspentCategories.length === 1) {
      onOpenCoverCategoryModal(overspentCategories[0].id);
      return;
    }

    dispatch(
      pushModal({
        modal: {
          name: 'category-autocomplete',
          options: {
            title:
              budgetType === 'envelope'
                ? t('Cover overspending')
                : t('Overspent categories'),
            month,
            categoryGroups: categoryGroupsToShow,
            showHiddenCategories: true,
            onSelect: (categoryId: string | null) => {
              if (budgetType === 'envelope' && categoryId) {
                onOpenCoverCategoryModal(categoryId);
              }
            },
            clearOnSelect: true,
            closeOnSelect: false,
          },
        },
      }),
    );
  }, [
    budgetType,
    categoryGroupsToShow,
    dispatch,
    month,
    onOpenCoverCategoryModal,
    overspentCategories,
    t,
  ]);

  const onCategorize = useCallback(() => {
    void navigate('/categories/uncategorized');
  }, [navigate]);

  const monthLabel = showMonthLabel
    ? monthUtils.format(month, 'MMMM', locale)
    : null;

  return (
    <BudgetStatusStripView
      month={month}
      monthLabel={monthLabel}
      overbudgetedAmount={overbudgetedAmount}
      overspent={overspent}
      uncategorized={uncategorized}
      budgetType={budgetType}
      onCoverOverbudgeted={onCoverOverbudgeted}
      onOpenOverspent={onOpenOverspent}
      onCategorize={onCategorize}
    />
  );
}

export type BudgetStatusStripViewProps = {
  month: string;
  monthLabel: string | null;
  overbudgetedAmount: number | null;
  overspent: { count: number; total: number } | null;
  uncategorized: { count: number; total: number } | null;
  budgetType: BudgetType;
  onCoverOverbudgeted: () => void;
  onOpenOverspent: () => void;
  onCategorize: () => void;
};

export function BudgetStatusStripView({
  month,
  monthLabel,
  overbudgetedAmount,
  overspent,
  uncategorized,
  budgetType,
  onCoverOverbudgeted,
  onOpenOverspent,
  onCategorize,
}: BudgetStatusStripViewProps) {
  const format = useFormat();

  const items: ReactNode[] = [];

  if (overbudgetedAmount != null) {
    items.push(
      <StatusItem
        key="overbudgeted"
        testId="budget-status-overbudgeted"
        tone="danger"
        action={<Trans>Cover</Trans>}
        onAction={onCoverOverbudgeted}
      >
        <Trans>
          You have budgeted more than your available funds (
          <FinancialText>
            {
              {
                amount: format(overbudgetedAmount, 'financial'),
              } as TransObjectLiteral
            }
          </FinancialText>
          )
        </Trans>
      </StatusItem>,
    );
  }

  if (overspent) {
    items.push(
      <StatusItem
        key="overspent"
        testId="budget-status-overspent"
        tone="danger"
        action={
          budgetType === 'envelope' ? <Trans>Cover</Trans> : <Trans>View</Trans>
        }
        onAction={onOpenOverspent}
      >
        <Trans count={overspent.count}>
          You have {{ count: overspent.count }} overspent categories (
          <FinancialText>
            {
              {
                amount: format(overspent.total, 'financial'),
              } as TransObjectLiteral
            }
          </FinancialText>
          )
        </Trans>
      </StatusItem>,
    );
  }

  if (uncategorized) {
    items.push(
      <StatusItem
        key="uncategorized"
        testId="budget-status-uncategorized"
        tone="warning"
        action={<Trans>Categorize</Trans>}
        onAction={onCategorize}
      >
        <Trans count={uncategorized.count}>
          You have {{ count: uncategorized.count }} uncategorized transactions (
          <FinancialText>
            {
              {
                amount: format(uncategorized.total, 'financial'),
              } as TransObjectLiteral
            }
          </FinancialText>
          )
        </Trans>
      </StatusItem>,
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <View
      data-testid="budget-status-strip"
      data-month={month}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
        marginLeft: 5,
        marginRight: 5 + getScrollbarWidth(),
        marginBottom: 5,
        padding: '6px 10px',
        backgroundColor: theme.tableBackground,
        border: '1px solid ' + theme.tableBorder,
        borderRadius: 4,
        flexShrink: 0,
        ...styles.smallText,
      }}
    >
      {monthLabel && (
        <Text
          style={{
            fontWeight: 500,
            color: theme.pageText,
            marginRight: 2,
          }}
        >
          {monthLabel}
        </Text>
      )}
      {items.flatMap((item, index) => {
        if (index === 0) {
          return [item];
        }

        return [
          <View
            key={`divider-${index}`}
            style={{
              width: 1,
              alignSelf: 'stretch',
              backgroundColor: theme.tableBorder,
            }}
          />,
          item,
        ];
      })}
    </View>
  );
}

type StatusItemProps = {
  testId: string;
  tone: 'danger' | 'warning';
  action: ReactNode;
  onAction: () => void;
  children: ReactNode;
};

function StatusItem({
  testId,
  tone,
  action,
  onAction,
  children,
}: StatusItemProps) {
  const color = tone === 'danger' ? theme.errorTextDarker : theme.warningText;

  return (
    <View
      data-testid={testId}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        minHeight: 24,
      }}
    >
      <Text style={{ color, lineHeight: 1.4 }}>{children}</Text>
      <Button
        variant="normal"
        onPress={onAction}
        style={{ padding: '2px 8px', fontSize: 12 }}
      >
        {action}
      </Button>
    </View>
  );
}
