import { act, render, screen } from '@testing-library/react';
import { DataProvider } from './DataContext';
import { SettingsProvider } from './SettingsProvider';
import { useData } from './data-context';
import { useSettings } from './settings-context';

function Probe() {
  const { categories, convertedExpenses, pendingCount, loadSample, addExpense } = useData();
  const { currency } = useSettings();
  const budgets = categories.reduce((t, c) => t + c.monthlyBudget, 0);
  const total = convertedExpenses.reduce((t, e) => t + e.amount, 0);
  return (
    <div>
      <p data-testid="currency">{currency}</p>
      <p data-testid="budgets">{budgets}</p>
      <p data-testid="total">{total}</p>
      <p data-testid="pending">{pendingCount}</p>
      <button onClick={loadSample}>sample</button>
      <button
        onClick={() =>
          addExpense({
            date: '2026-12-20',
            amount: 25,
            currency: 'USD',
            rate: 84,
            rateBase: 'INR',
            categoryId: 'food',
            paymentMethod: 'UPI',
            note: '',
          })
        }
      >
        add usd
      </button>
    </div>
  );
}

const mount = (detected) =>
  render(
    <SettingsProvider detected={() => detected}>
      <DataProvider>
        <Probe />
      </DataProvider>
    </SettingsProvider>,
  );

beforeEach(() => localStorage.clear());

it('starts with the rupee budgets for rupees', () => {
  mount('INR');
  expect(screen.getByTestId('budgets')).toHaveTextContent('45000');
});

it('starts with no budgets in any other currency', () => {
  mount('USD');
  expect(screen.getByTestId('budgets')).toHaveTextContent('0');
  expect(screen.getByTestId('budgets')).not.toHaveTextContent('45000');
});

it('switches to rupees when the sample data is loaded', () => {
  mount('USD');
  act(() => screen.getByText('sample').click());
  expect(screen.getByTestId('currency')).toHaveTextContent('INR');
  expect(screen.getByTestId('budgets')).toHaveTextContent('45000');
});

it('sums a foreign expense in the main currency using its saved rate', () => {
  mount('INR');
  act(() => screen.getByText('add usd').click());
  expect(screen.getByTestId('total')).toHaveTextContent('2100');
  expect(screen.getByTestId('pending')).toHaveTextContent('0');
});
