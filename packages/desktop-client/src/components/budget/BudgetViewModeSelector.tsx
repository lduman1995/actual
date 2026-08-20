import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import type { BudgetViewMode } from './budgetViewMode';

type BudgetViewModeSelectorProps = {
  viewMode: BudgetViewMode;
  onChange: (viewMode: BudgetViewMode) => void;
};

export function BudgetViewModeSelector({
  viewMode,
  onChange,
}: BudgetViewModeSelectorProps) {
  const { t } = useTranslation();

  return (
    <View
      data-testid="budget-view-mode"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        marginRight: 16,
        WebkitAppRegion: 'no-drag',
      }}
      title={t('Choose how the budget table is shown')}
    >
      <ModeButton
        selected={viewMode === 'spreadsheet'}
        onPress={() => onChange('spreadsheet')}
      >
        <Trans>Spreadsheet</Trans>
      </ModeButton>
      <ModeButton
        selected={viewMode === 'available'}
        onPress={() => onChange('available')}
      >
        <Trans>Available</Trans>
      </ModeButton>
    </View>
  );
}

type ModeButtonProps = {
  selected: boolean;
  onPress: () => void;
  children: ReactNode;
};

function ModeButton({ selected, onPress, children }: ModeButtonProps) {
  return (
    <Button
      variant="bare"
      aria-pressed={selected}
      onPress={onPress}
      style={{
        padding: '3px 8px',
        fontSize: 13,
        fontWeight: selected ? 500 : 400,
        color: selected ? theme.pageText : theme.pageTextSubdued,
      }}
    >
      {children}
    </Button>
  );
}
