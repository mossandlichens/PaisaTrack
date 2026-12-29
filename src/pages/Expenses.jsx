import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import Icon from '../components/Icon';
import {
  ButtonLink,
  Card,
  CategoryChip,
  EmptyState,
  ExpenseAmount,
  PageHeader,
} from '../components/ui';
import { useData } from '../context/data-context';
import { filterExpenses, SORTS, sortExpenses, sum } from '../lib/calc';
import { toCSV } from '../lib/csv';
import { downloadText } from '../lib/download';
import { formatDate } from '../lib/format';
import { useMoney } from '../context/settings-context';

const PAGE_SIZE = 8;

export default function Expenses() {
  const { money, currency } = useMoney();
  const {
    convertedExpenses: allExpenses,
    categories,
    categoryById,
    deleteExpense,
    accounts,
  } = useData();
  const [filters, setFilters] = useState({
    search: '',
    categoryId: '',
    from: '',
    to: '',
    accountId: '',
  });
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  const expenses = useMemo(
    () =>
      filters.accountId
        ? allExpenses.filter((e) => e.accountId === filters.accountId)
        : allExpenses,
    [allExpenses, filters.accountId],
  );
  const filtered = useMemo(
    () => sortExpenses(filterExpenses(expenses, filters), sort),
    [expenses, filters, sort],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  useEffect(() => setPage(1), [filters, sort]);

  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const exportCSV = () =>
    downloadText('paisatrack-expenses.csv', toCSV(filtered, categories, currency));

  return (
    <>
      <PageHeader
        title="Expenses"
        subtitle={`${filtered.length} of ${expenses.length} expenses · Total ${money(sum(filtered))}`}
      >
        <ButtonLink to="/import" icon="upload" variant="secondary">
          Import statement
        </ButtonLink>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={exportCSV}
          disabled={!filtered.length}
        >
          <Icon name="download" />
          Export CSV
        </button>
        <ButtonLink to="/expenses/new" icon="plus">
          Add expense
        </ButtonLink>
      </PageHeader>

      <Card
        role="search"
        aria-label="Filter expenses"
        className="flex flex-wrap items-end gap-3 p-4"
      >
        <label className="field-label flex-[2_1_240px]">
          Search
          <span className="relative block">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-[13px] text-muted"
            />
            <input
              type="search"
              className="input pl-10"
              placeholder="Search notes"
              value={filters.search}
              onChange={set('search')}
            />
          </span>
        </label>
        <label className="field-label flex-[1_1_150px]">
          Category
          <select className="input" value={filters.categoryId} onChange={set('categoryId')}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label flex-[1_1_150px]">
          From
          <input type="date" className="input" value={filters.from} onChange={set('from')} />
        </label>
        <label className="field-label flex-[1_1_150px]">
          To
          <input type="date" className="input" value={filters.to} onChange={set('to')} />
        </label>
        {accounts.length > 0 && (
          <label className="field-label flex-[1_1_150px]">
            Account
            <select className="input" value={filters.accountId} onChange={set('accountId')}>
              <option value="">All accounts</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field-label flex-[1_1_150px]">
          Sort by
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </Card>

      {expenses.length === 0 ? (
        <EmptyState
          title="No expenses yet"
          action={
            <ButtonLink to="/expenses/new" icon="plus">
              Add expense
            </ButtonLink>
          }
        >
          Expenses you add will be listed here.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching expenses">
          Try a different search or clear the filters.
        </EmptyState>
      ) : (
        <Card className="overflow-x-auto" aria-label="Expense list" tabIndex={0}>
          <table className="data-table min-w-[760px]">
            <thead>
              <tr>
                <th scope="col" className="w-[13%]">
                  Date
                </th>
                <th scope="col" className="w-[29%]">
                  Note
                </th>
                <th scope="col" className="w-[17%]">
                  Category
                </th>
                <th scope="col" className="w-[15%]">
                  Payment
                </th>
                <th scope="col" className="w-[14%] !text-right">
                  Amount
                </th>
                <th scope="col" className="w-[12%] !text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap text-muted">{formatDate(e.date)}</td>
                  <th scope="row" className="text-left font-medium">
                    {e.note || '—'}
                    {e.importId && (
                      <span className="ml-2 inline-flex rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted">
                        Imported
                      </span>
                    )}
                    {e.accountId && accounts.find((a) => a.id === e.accountId) && (
                      <span className="block text-xs font-normal text-muted">
                        {accounts.find((a) => a.id === e.accountId).name}
                      </span>
                    )}
                  </th>
                  <td>
                    <CategoryChip category={categoryById(e.categoryId)} />
                  </td>
                  <td className="text-muted">{e.paymentMethod}</td>
                  <td className="text-right font-semibold">
                    <ExpenseAmount expense={e} />
                  </td>
                  <td className="!py-2 text-right">
                    <div className="inline-flex gap-1">
                      <Link
                        to={`/expenses/${e.id}/edit`}
                        className="icon-btn"
                        aria-label={`Edit ${e.note || 'expense'}`}
                      >
                        <Icon name="edit" />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn !text-danger"
                        aria-label={`Delete ${e.note || 'expense'}`}
                        onClick={() => setPendingDelete(e)}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {filtered.length > PAGE_SIZE && (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted"
        >
          <span>
            Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)}{' '}
            of {filtered.length}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className="btn btn-secondary !px-3.5"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-current={n === current ? 'page' : undefined}
                aria-label={`Page ${n}`}
                className={`btn !min-w-[44px] !px-0 ${n === current ? 'bg-ink text-paper' : 'btn-secondary'}`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary !px-3.5"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              Next
            </button>
          </div>
        </nav>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this expense?"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          deleteExpense(pendingDelete.id);
          setPendingDelete(null);
        }}
      >
        {pendingDelete && (
          <>
            <strong className="text-ink">{pendingDelete.note || 'Expense'}</strong> ·{' '}
            {money(pendingDelete.original.amount, pendingDelete.original.currency)} on{' '}
            {formatDate(pendingDelete.date)} will be removed. This can’t be undone.
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
