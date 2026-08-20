import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TestProviders } from '#mocks';

import { BudgetStatusStripView } from './BudgetStatusStrip';

describe('BudgetStatusStripView', () => {
  const noop = vi.fn();

  it('renders nothing when the month has no problems', () => {
    const { container } = render(
      <TestProviders>
        <BudgetStatusStripView
          month="2026-08"
          monthLabel={null}
          overbudgetedAmount={null}
          overspent={null}
          uncategorized={null}
          budgetType="envelope"
          onCoverOverbudgeted={noop}
          onOpenOverspent={noop}
          onCategorize={noop}
        />
      </TestProviders>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('shows overspent categories with a Cover action in envelope mode', async () => {
    const onOpenOverspent = vi.fn();

    render(
      <TestProviders>
        <BudgetStatusStripView
          month="2026-08"
          monthLabel="August"
          overbudgetedAmount={null}
          overspent={{ count: 2, total: -4500 }}
          uncategorized={null}
          budgetType="envelope"
          onCoverOverbudgeted={noop}
          onOpenOverspent={onOpenOverspent}
          onCategorize={noop}
        />
      </TestProviders>,
    );

    expect(screen.getByTestId('budget-status-strip')).toHaveAttribute(
      'data-month',
      '2026-08',
    );
    expect(screen.getByText('August')).toBeInTheDocument();
    expect(screen.getByTestId('budget-status-overspent')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cover' }));
    expect(onOpenOverspent).toHaveBeenCalledTimes(1);
  });

  it('shows a View action for overspent categories in tracking mode', () => {
    render(
      <TestProviders>
        <BudgetStatusStripView
          month="2026-08"
          monthLabel={null}
          overbudgetedAmount={null}
          overspent={{ count: 1, total: -1200 }}
          uncategorized={null}
          budgetType="tracking"
          onCoverOverbudgeted={noop}
          onOpenOverspent={noop}
          onCategorize={noop}
        />
      </TestProviders>,
    );

    expect(screen.getByRole('button', { name: 'View' })).toBeInTheDocument();
  });

  it('shows overbudgeted and uncategorized actions', async () => {
    const onCoverOverbudgeted = vi.fn();
    const onCategorize = vi.fn();

    render(
      <TestProviders>
        <BudgetStatusStripView
          month="2026-08"
          monthLabel={null}
          overbudgetedAmount={-8000}
          overspent={null}
          uncategorized={{ count: 3, total: 2500 }}
          budgetType="envelope"
          onCoverOverbudgeted={onCoverOverbudgeted}
          onOpenOverspent={noop}
          onCategorize={onCategorize}
        />
      </TestProviders>,
    );

    expect(
      screen.getByTestId('budget-status-overbudgeted'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('budget-status-uncategorized'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cover' }));
    expect(onCoverOverbudgeted).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Categorize' }));
    expect(onCategorize).toHaveBeenCalledTimes(1);
  });
});
