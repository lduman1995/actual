import React from 'react';
import type { CSSProperties, MouseEventHandler } from 'react';
import { useTranslation } from 'react-i18next';

import { Block } from '@actual-app/components/block';
import { styles } from '@actual-app/components/styles';
import { theme } from '@actual-app/components/theme';
import { Tooltip } from '@actual-app/components/tooltip';
import { View } from '@actual-app/components/view';
import { css } from '@emotion/css';

import {
  useEnvelopeSheetName,
  useEnvelopeSheetValue,
} from '#components/budget/envelope/EnvelopeBudgetComponents';
import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';
import { envelopeBudget } from '#spreadsheet/bindings';

import { TotalsList } from './TotalsList';

type ToBudgetAmountProps = {
  prevMonthName: string;
  style?: CSSProperties;
  amountStyle?: CSSProperties;
  onClick: () => void;
  onContextMenu?: MouseEventHandler;
  isTotalsListTooltipDisabled?: boolean;
  compact?: boolean;
};

export function ToBudgetAmount({
  prevMonthName,
  style,
  amountStyle,
  onClick,
  isTotalsListTooltipDisabled = false,
  onContextMenu,
  compact = false,
}: ToBudgetAmountProps) {
  const { t } = useTranslation();
  const sheetName = useEnvelopeSheetName(envelopeBudget.toBudget);
  const sheetValue = useEnvelopeSheetValue({
    name: envelopeBudget.toBudget,
    value: 0,
  });
  const format = useFormat();
  const availableValue = sheetValue;
  if (typeof availableValue !== 'number' && availableValue !== null) {
    throw new Error(
      'Expected availableValue to be a number but got ' + availableValue,
    );
  }
  const num = availableValue ?? 0;
  const isNegative = num < 0;
  const isPositive = num > 0;

  const label = isNegative ? t('Overbudgeted:') : t('To Budget:');
  const amountColor = isPositive
    ? theme.toBudgetPositive
    : isNegative
      ? theme.toBudgetNegative
      : theme.toBudgetZero;

  return (
    <View
      style={{
        alignItems: compact ? 'flex-end' : 'center',
        ...style,
      }}
    >
      {compact ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'baseline',
            gap: 6,
          }}
        >
          <Block style={{ fontSize: 13, color: theme.pageTextSubdued }}>
            {label}
          </Block>
          <Tooltip
            content={
              <TotalsList
                prevMonthName={prevMonthName}
                style={{
                  padding: 7,
                }}
              />
            }
            placement="bottom"
            offset={3}
            triggerProps={{ isDisabled: isTotalsListTooltipDisabled }}
          >
            <PrivacyFilter>
              <Block
                onClick={onClick}
                onContextMenu={onContextMenu}
                data-cellname={sheetName}
                className={css({
                  fontSize: 15,
                  fontWeight: 500,
                  userSelect: 'none',
                  cursor: 'pointer',
                  color: amountColor,
                  borderBottom: '1px solid transparent',
                  ':hover': {
                    borderColor: amountColor,
                  },
                })}
              >
                <FinancialText>{format(num, 'financial')}</FinancialText>
              </Block>
            </PrivacyFilter>
          </Tooltip>
        </View>
      ) : (
        <>
          <Block>{label}</Block>
          <View>
            <Tooltip
              content={
                <TotalsList
                  prevMonthName={prevMonthName}
                  style={{
                    padding: 7,
                  }}
                />
              }
              placement="bottom"
              offset={3}
              triggerProps={{ isDisabled: isTotalsListTooltipDisabled }}
            >
              <PrivacyFilter
                style={{
                  textAlign: 'center',
                }}
              >
                <Block
                  onClick={onClick}
                  onContextMenu={onContextMenu}
                  data-cellname={sheetName}
                  className={css([
                    styles.veryLargeText,
                    {
                      fontWeight: 400,
                      userSelect: 'none',
                      cursor: 'pointer',
                      color: amountColor,
                      marginBottom: -1,
                      borderBottom: '1px solid transparent',
                      ':hover': {
                        borderColor: amountColor,
                      },
                    },
                    amountStyle,
                  ])}
                >
                  <FinancialText>{format(num, 'financial')}</FinancialText>
                </Block>
              </PrivacyFilter>
            </Tooltip>
          </View>
        </>
      )}
    </View>
  );
}
