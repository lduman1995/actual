import { useMemo } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgDelete } from '@actual-app/components/icons/v0';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { TextOneLine } from '@actual-app/components/text-one-line';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';
import { q } from '@actual-app/core/shared/query';
import {
  format as formatDate,
  isValid as isDateValid,
  parseISO,
} from 'date-fns';

import { useCategory } from '#hooks/useCategory';
import { useDateFormat } from '#hooks/useDateFormat';
import { useLocale } from '#hooks/useLocale';
import { useTransactions } from '#hooks/useTransactions';

import { CategoryActivityList } from './CategoryActivityList';
import { getCategoryMonthFilter } from './getCategoryMonthFilter';

export const CATEGORY_INSPECTOR_WIDTH = 320;

type CategoryInspectorProps = {
  categoryId: string;
  month: string;
  onClose: () => void;
  onOpenInAccounts: () => void;
};

export function CategoryInspector({
  categoryId,
  month,
  onClose,
  onOpenInAccounts,
}: CategoryInspectorProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const dateFormat = useDateFormat() || 'MM/dd/yyyy';
  const { data: category } = useCategory(categoryId);

  const transactionsQuery = useMemo(
    () =>
      q('transactions')
        .options({ splits: 'inline' })
        .filter(getCategoryMonthFilter(categoryId, month))
        .select('*'),
    [categoryId, month],
  );

  const { transactions, isPending } = useTransactions({
    query: transactionsQuery,
    options: { pageSize: 100 },
  });

  const dateLabels = useMemo(() => {
    const labels: Record<string, string> = {};
    for (const transaction of transactions) {
      const parsed = parseISO(transaction.date);
      labels[transaction.id] = isDateValid(parsed)
        ? formatDate(parsed, dateFormat)
        : transaction.date;
    }
    return labels;
  }, [dateFormat, transactions]);

  const monthLabel = monthUtils.format(month, "MMMM ''yy", locale);

  return (
    <View
      data-testid="category-inspector"
      data-category={categoryId}
      data-month={month}
      aria-label={t('Category transactions')}
      style={{
        width: CATEGORY_INSPECTOR_WIDTH,
        flexShrink: 0,
        height: '100%',
        backgroundColor: theme.tableBackground,
        borderLeft: '1px solid ' + theme.tableBorder,
        ...styles.smallText,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          padding: '8px 8px 8px 12px',
          borderBottom: '1px solid ' + theme.tableBorder,
          flexShrink: 0,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <TextOneLine
            style={{
              fontWeight: 500,
              fontSize: 14,
              color: theme.pageText,
            }}
          >
            {category?.name ?? <Trans>Category</Trans>}
          </TextOneLine>
          <Text style={{ color: theme.pageTextSubdued, fontSize: 12 }}>
            {monthLabel}
          </Text>
        </View>
        <Button
          variant="bare"
          onPress={onClose}
          aria-label={t('Close')}
          style={{ padding: 6 }}
        >
          <SvgDelete width={10} />
        </Button>
      </View>

      {isPending ? (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.pageTextSubdued,
          }}
        >
          <Trans>Loading...</Trans>
        </View>
      ) : (
        <CategoryActivityList
          transactions={transactions}
          dateLabels={dateLabels}
        />
      )}

      <View
        style={{
          padding: 10,
          borderTop: '1px solid ' + theme.tableBorder,
          flexShrink: 0,
        }}
      >
        <Button
          variant="normal"
          onPress={onOpenInAccounts}
          style={{ width: '100%' }}
        >
          <Trans>Open in accounts</Trans>
        </Button>
      </View>
    </View>
  );
}
