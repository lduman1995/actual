import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { useResponsive } from '@actual-app/components/hooks/useResponsive';
import { Paragraph } from '@actual-app/components/paragraph';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { send } from '@actual-app/core/platform/client/connection';
import * as monthUtils from '@actual-app/core/shared/months';

import { MobileBackButton } from '#components/mobile/MobileBackButton';
import { MobilePageHeader, Page, PageHeader } from '#components/Page';
import { LoadingIndicator } from '#components/reports/LoadingIndicator';
import { useCategories } from '#hooks/useCategories';
import { useNavigate } from '#hooks/useNavigate';
import { useSyncedPref } from '#hooks/useSyncedPref';

import {
  budgetGristRowsToCsv,
  buildBudgetGristRows,
  getGristDumpMonths,
} from './buildBudgetGristCsv';
import type { BudgetMonthCell } from './buildBudgetGristCsv';
import { GristEmbed } from './GristEmbed';

export function GristPlayground() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isNarrowWidth } = useResponsive();
  const [budgetTypePref] = useSyncedPref('budgetType');
  const { data: categories, isPending } = useCategories();

  const [csv, setCsv] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDumping, setIsDumping] = useState(false);
  const [embedKey, setEmbedKey] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);

  const grouped = categories?.grouped;
  const budgetType = budgetTypePref === 'tracking' ? 'tracking' : 'envelope';

  useEffect(() => {
    if (isPending || !grouped) {
      return;
    }

    const groups = grouped;
    let cancelled = false;

    async function dumpBudget() {
      setIsDumping(true);
      setError(null);

      try {
        const { start, end } = await send('get-budget-bounds');
        const months = getGristDumpMonths(
          start,
          end,
          monthUtils.currentMonth(),
        );
        const method =
          budgetType === 'tracking'
            ? 'tracking-budget-month'
            : 'envelope-budget-month';
        const cellsByMonth: Record<string, BudgetMonthCell[]> = {};

        for (let index = 0; index < months.length; index += 6) {
          const batch = months.slice(index, index + 6);
          const results = await Promise.all(
            batch.map(async month => {
              const cells = await send(method, { month });
              return [month, cells] as const;
            }),
          );

          for (const [month, cells] of results) {
            cellsByMonth[month] = cells;
          }
        }

        if (cancelled) {
          return;
        }

        const rows = buildBudgetGristRows(groups, months, cellsByMonth);
        setCsv(budgetGristRowsToCsv(rows));
        setEmbedKey(key => key + 1);
      } catch (cause) {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : t('Could not dump budget numbers.'),
          );
        }
      } finally {
        if (!cancelled) {
          setIsDumping(false);
        }
      }
    }

    void dumpBudget();

    return () => {
      cancelled = true;
    };
  }, [budgetType, grouped, isPending, reloadNonce, t]);

  function downloadCsv() {
    if (!csv) {
      return;
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'actual-budget-grist.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const title = t('Grist playground');

  return (
    <Page
      padding={0}
      header={
        isNarrowWidth ? (
          <MobilePageHeader
            title={title}
            leftContent={
              <MobileBackButton onPress={() => navigate('/reports')} />
            }
          />
        ) : (
          <PageHeader title={title} />
        )
      }
    >
      <View
        style={{
          flex: 1,
          minHeight: 0,
          padding: isNarrowWidth ? '8px 10px 0' : '8px 20px 0',
        }}
      >
        <View
          style={{
            flexDirection: isNarrowWidth ? 'column' : 'row',
            alignItems: isNarrowWidth ? 'stretch' : 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingBottom: 8,
            borderBottom: `1px solid ${theme.tableBorder}`,
          }}
        >
          <Paragraph
            style={{
              margin: 0,
              color: theme.pageTextSubdued,
              maxWidth: 720,
            }}
          >
            <Trans>
              This dumps the last 24 months of budgeted, spent, and leftover
              amounts into Grist. It is one-way: changes in Grist are not saved
              back to Actual, and Grist itself loads from a third-party CDN.
            </Trans>
          </Paragraph>
          <View style={{ flexDirection: 'row', gap: 8, flexShrink: 0 }}>
            <Button onPress={downloadCsv} isDisabled={!csv}>
              <Trans>Download CSV</Trans>
            </Button>
            <Button
              variant="primary"
              onPress={() => setReloadNonce(nonce => nonce + 1)}
              isDisabled={isPending || isDumping}
            >
              <Trans>Reload dump</Trans>
            </Button>
          </View>
        </View>

        {error && (
          <Text style={{ color: theme.errorText, paddingTop: 12 }}>
            {error}
          </Text>
        )}

        <View style={{ flex: 1, minHeight: 0, paddingTop: 8 }}>
          {(isPending || isDumping || !csv) && !error ? (
            <LoadingIndicator message={t('Dumping budget numbers...')} />
          ) : csv ? (
            <GristEmbed
              key={embedKey}
              csv={csv}
              documentName={title}
              onDownloadCsv={downloadCsv}
            />
          ) : null}
        </View>
      </View>
    </Page>
  );
}
