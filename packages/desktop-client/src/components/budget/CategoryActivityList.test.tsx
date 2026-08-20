import React from 'react';

import type { TransactionEntity } from '@actual-app/core/types/models';
import { render, screen } from '@testing-library/react';

import { TestProviders } from '#mocks';

import { CategoryActivityList } from './CategoryActivityList';

function makeTransaction(
  overrides: Partial<TransactionEntity> &
    Pick<TransactionEntity, 'id' | 'amount' | 'date'>,
): TransactionEntity {
  return {
    account: 'acct-1',
    ...overrides,
  };
}

describe('CategoryActivityList', () => {
  it('shows an empty state when there are no transactions', () => {
    render(
      <TestProviders>
        <CategoryActivityList transactions={[]} dateLabels={{}} />
      </TestProviders>,
    );

    expect(screen.getByTestId('category-activity-empty')).toBeInTheDocument();
    expect(screen.getByText('No transactions this month')).toBeInTheDocument();
  });

  it('renders a row for each transaction', () => {
    render(
      <TestProviders>
        <CategoryActivityList
          transactions={[
            makeTransaction({
              id: 'tx-1',
              date: '2026-08-04',
              amount: -1250,
            }),
            makeTransaction({
              id: 'tx-2',
              date: '2026-08-12',
              amount: -4000,
            }),
          ]}
          dateLabels={{ 'tx-1': '08/04/2026', 'tx-2': '08/12/2026' }}
        />
      </TestProviders>,
    );

    expect(screen.getAllByTestId('category-activity-row')).toHaveLength(2);
    expect(screen.getByText('08/04/2026')).toBeInTheDocument();
    expect(screen.getByText('08/12/2026')).toBeInTheDocument();
    expect(screen.getByText('-12.50')).toBeInTheDocument();
    expect(screen.getByText('-40.00')).toBeInTheDocument();
  });
});
