import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Categories from './pages/Categories';
import AccountsRules from './pages/AccountsRules';
import Dashboard from './pages/Dashboard';
import Import from './pages/Import';
import ImportHistory from './pages/ImportHistory';
import ExpenseForm from './pages/ExpenseForm';
import Expenses from './pages/Expenses';
import NotFound from './pages/NotFound';
import Reports from './pages/Reports';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="expenses/new" element={<ExpenseForm />} />
        <Route path="expenses/:id/edit" element={<ExpenseForm />} />
        <Route path="categories" element={<Categories />} />
        <Route path="reports" element={<Reports />} />
        <Route path="import" element={<Import />} />
        <Route path="accounts" element={<AccountsRules />} />
        <Route path="imports" element={<ImportHistory />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
