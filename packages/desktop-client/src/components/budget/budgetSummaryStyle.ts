import { styles } from '@actual-app/components/styles';
import type { CSSProperties } from '@actual-app/components/styles';
import { theme } from '@actual-app/components/theme';

export function getBudgetSummaryContainerStyle({
  isCurrentMonth,
  compact,
}: {
  isCurrentMonth: boolean;
  compact: boolean;
}): CSSProperties {
  return {
    backgroundColor: isCurrentMonth
      ? theme.budgetCurrentMonth
      : theme.budgetOtherMonth,
    flex: 1,
    cursor: 'default',
    overflow: 'hidden',
    '& .hover-visible': {
      opacity: 0,
      transition: 'opacity .25s',
    },
    '&:hover .hover-visible': {
      opacity: 1,
    },
    ...(compact
      ? {
          borderRight: '1px solid ' + theme.tableBorder,
        }
      : {
          boxShadow: styles.cardShadow,
          borderRadius: 6,
          marginLeft: 0,
          marginRight: 0,
          marginTop: 5,
          marginBottom: 5,
        }),
  };
}
