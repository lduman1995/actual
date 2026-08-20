import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TestProviders } from '#mocks';

import { BudgetViewModeSelector } from './BudgetViewModeSelector';

describe('BudgetViewModeSelector', () => {
  it('marks the current mode as pressed', () => {
    render(
      <TestProviders>
        <BudgetViewModeSelector viewMode="spreadsheet" onChange={vi.fn()} />
      </TestProviders>,
    );

    expect(screen.getByRole('button', { name: 'Spreadsheet' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Available' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('notifies when a different mode is chosen', async () => {
    const onChange = vi.fn();

    render(
      <TestProviders>
        <BudgetViewModeSelector viewMode="spreadsheet" onChange={onChange} />
      </TestProviders>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Available' }));
    expect(onChange).toHaveBeenCalledWith('available');
  });
});
