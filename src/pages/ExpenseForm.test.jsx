import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DataProvider } from '../context/DataContext';
import { SettingsProvider } from '../context/SettingsProvider';
import ExpenseForm from './ExpenseForm';

function setup(main = 'INR') {
  localStorage.clear();
  render(
    <MemoryRouter
      initialEntries={['/expenses/new']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <SettingsProvider detected={() => main}>
        <DataProvider>
          <Routes>
            <Route path="/expenses/new" element={<ExpenseForm />} />
            <Route path="/expenses" element={<p>List page</p>} />
          </Routes>
        </DataProvider>
      </SettingsProvider>
    </MemoryRouter>,
  );
}

describe('ExpenseForm', () => {
  it('shows errors and focuses the first invalid field', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Save expense' }));
    expect(screen.getByText('Enter an amount more than ₹0')).toBeInTheDocument();
    expect(screen.getByText('Choose a category')).toBeInTheDocument();
    expect(screen.getByLabelText('Amount')).toHaveFocus();
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true');
  });

  it('saves a valid expense to localStorage', async () => {
    setup();
    await userEvent.type(screen.getByLabelText('Amount'), '640');
    await userEvent.click(screen.getByRole('button', { name: 'Food' }));
    await userEvent.type(screen.getByLabelText('Note'), 'Swiggy dinner');
    await userEvent.click(screen.getByRole('button', { name: 'Save expense' }));
    expect(screen.getByText('List page')).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem('paisatrack.expenses'));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      amount: 640,
      categoryId: 'food',
      note: 'Swiggy dinner',
      paymentMethod: 'UPI',
    });
  });

  it('saves an expense in another currency with its rate', async () => {
    setup();
    await userEvent.type(screen.getByLabelText('Amount'), '25');
    await userEvent.selectOptions(screen.getByLabelText('Currency'), 'USD');
    expect(screen.getByText('Enter the rate to see the amount in INR.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Exchange rate/), '84');
    expect(screen.getByText('That is ₹2,100 in INR.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Food' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save expense' }));
    const saved = JSON.parse(localStorage.getItem('paisatrack.expenses'));
    expect(saved[0]).toMatchObject({ amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' });
  });

  it('needs a rate for another currency and focuses it', async () => {
    setup();
    await userEvent.type(screen.getByLabelText('Amount'), '25');
    await userEvent.selectOptions(screen.getByLabelText('Currency'), 'USD');
    await userEvent.click(screen.getByRole('button', { name: 'Food' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save expense' }));
    expect(screen.getByText('Enter an exchange rate more than 0')).toBeInTheDocument();
    expect(screen.getByLabelText(/Exchange rate/)).toHaveFocus();
    expect(localStorage.getItem('paisatrack.expenses')).toBe('[]');
  });

  it('starts in the main currency and keeps no rate for it', async () => {
    setup('USD');
    expect(screen.getByLabelText('Currency')).toHaveValue('USD');
    expect(screen.queryByLabelText(/Exchange rate/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save expense' }));
    expect(screen.getByText('Enter an amount more than $0.00')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Amount'), '12.5');
    await userEvent.click(screen.getByRole('button', { name: 'Food' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save expense' }));
    const saved = JSON.parse(localStorage.getItem('paisatrack.expenses'));
    expect(saved[0]).toMatchObject({ amount: 12.5, currency: 'USD' });
    expect(saved[0].rate).toBeUndefined();
  });
});
