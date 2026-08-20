import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { TextOneLine } from '@actual-app/components/text-one-line';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransactionEntity } from '@actual-app/core/types/models';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { DisplayId } from '#components/util/DisplayId';
import { useFormat } from '#hooks/useFormat';

type CategoryActivityListProps = {
  transactions: ReadonlyArray<TransactionEntity>;
  dateLabels: Record<string, string>;
};

export function CategoryActivityList({
  transactions,
  dateLabels,
}: CategoryActivityListProps) {
  const format = useFormat();

  if (transactions.length === 0) {
    return (
      <View
        data-testid="category-activity-empty"
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        }}
      >
        <Text style={{ color: theme.pageTextSubdued, fontSize: 13 }}>
          <Trans>No transactions this month</Trans>
        </Text>
      </View>
    );
  }

  return (
    <View
      data-testid="category-activity-list"
      style={{ flex: 1, minHeight: 0, overflow: 'auto' }}
    >
      <View
        style={{
          flexDirection: 'row',
          padding: '6px 10px',
          borderBottom: '1px solid ' + theme.tableBorder,
          color: theme.tableHeaderText,
          fontSize: 12,
          flexShrink: 0,
        }}
      >
        <Text style={{ width: 72 }}>
          <Trans>Date</Trans>
        </Text>
        <Text style={{ flex: 1, paddingLeft: 8 }}>
          <Trans>Payee</Trans>
        </Text>
        <Text style={{ width: 80, textAlign: 'right' }}>
          <Trans>Amount</Trans>
        </Text>
      </View>
      {transactions.map((transaction, index) => (
        <View
          key={transaction.id}
          data-testid="category-activity-row"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: '6px 10px',
            borderBottom: '1px solid ' + theme.tableBorder,
            backgroundColor:
              index % 2 === 0
                ? theme.tableBackground
                : theme.tableRowBackgroundAlternate,
            fontSize: 13,
          }}
        >
          <Text style={{ width: 72, color: theme.pageText, flexShrink: 0 }}>
            {dateLabels[transaction.id] ?? transaction.date}
          </Text>
          <View style={{ flex: 1, paddingLeft: 8, minWidth: 0 }}>
            {transaction.payee ? (
              <DisplayId type="payees" id={transaction.payee} />
            ) : (
              <TextOneLine style={{ color: theme.pageTextSubdued }}>
                <Trans>None</Trans>
              </TextOneLine>
            )}
          </View>
          <Text style={{ width: 80, textAlign: 'right', flexShrink: 0 }}>
            <PrivacyFilter>
              <FinancialText>
                {format(transaction.amount, 'financial')}
              </FinancialText>
            </PrivacyFilter>
          </Text>
        </View>
      ))}
    </View>
  );
}
