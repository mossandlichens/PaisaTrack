import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DataProvider } from '../context/DataContext';
import ExpenseForm from './ExpenseForm';

function setup() {
  localStorage.clear();
  render(
    <MemoryRouter
      initialEntries={['/expenses/new']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <DataProvider>
        <Routes>
          <Route path="/expenses/new" element={<ExpenseForm />} />
          <Route path="/expenses" element={<p>List page</p>} />
        </Routes>
      </DataProvider>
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
});
