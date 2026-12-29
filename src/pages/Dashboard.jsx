import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryDonut, MonthlyBars } from '../components/Charts';
import MonthSelect from '../components/MonthSelect';
import { useMonthOptions } from '../hooks/useMonthOptions';
import {
  BudgetAlert,
  ButtonLink,
  Card,
  CategoryChip,
  EmptyState,
  PageHeader,
  ProgressBar,
  StatCard,
  ExpenseAmount,
} from '../components/ui';
import { useData } from '../context/data-context';
import {
  budgetAlerts,
  budgetStatus,
  expensesInMonth,
  monthlyTotals,
  monthSummary,
  sortExpenses,
  spendingByCategory,
} from '../lib/calc';
import { currentMonthKey, formatDate, formatMonth } from '../lib/format';
import { useMoney } from '../context/settings-context';

export default function Dashboard() {
  const { money } = useMoney();
  const { convertedExpenses: expenses, categories, categoryById, loadSample } = useData();
  const [monthKey, setMonthKey] = useState(currentMonthKey());
  const months = useMonthOptions(expenses);

  const summary = useMemo(
    () => monthSummary(expenses, categories, monthKey),
    [expenses, categories, monthKey],
  );
  const byCategory = useMemo(
    () => spendingByCategory(expenses, categories, monthKey),
    [expenses, categories, monthKey],
  );
  const trend = useMemo(() => monthlyTotals(expenses, monthKey, 6), [expenses, monthKey]);
  const status = useMemo(
    () => budgetStatus(expenses, categories, monthKey),
    [expenses, categories, monthKey],
  );
  const alerts = budgetAlerts(status);
  const recent = sortExpenses(expensesInMonth(expenses, monthKey), 'newest').slice(0, 5);
  const budgets = status
    .filter((s) => s.budget > 0 && s.spent > 0 && s.level !== 'full')
    .sort((a, b) => b.used - a.used)
    .slice(0, 4);

  if (expenses.length === 0) {
    return (
      <>
        <PageHeader
          title="Dashboard"
          subtitle="Track your spending by category and stay on budget."
        />
        <EmptyState
          title="No expenses yet"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink to="/expenses/new" icon="plus">
                Add your first expense
              </ButtonLink>
              <button type="button" className="btn btn-secondary" onClick={loadSample}>
                Load sample data
              </button>
            </div>
          }
        >
          Add an expense to see your totals, charts and budget alerts here.
        </EmptyState>
      </>
    );
  }

  const changeNote =
    summary.previous > 0
      ? `${money(Math.abs(summary.change))} ${summary.change >= 0 ? 'more' : 'less'} than last month`
      : 'No spending last month';

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${formatMonth(monthKey)} · ${summary.count} expense${summary.count === 1 ? '' : 's'}`}
      >
        <MonthSelect value={monthKey} onChange={setMonthKey} options={months} />
        <ButtonLink
          to="/expenses/new"
          icon="plus"
          className="btn btn-primary hidden md:inline-flex"
        >
          Add expense
        </ButtonLink>
      </PageHeader>

      {alerts[0] && <BudgetAlert alert={alerts[0]} />}

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Spent this month"
          value={money(summary.total)}
          note={changeNote}
          tone={summary.change > 0 && summary.previous > 0 ? 'warn' : 'good'}
        />
        <StatCard
          label="Budget left"
          value={money(summary.remaining)}
          note={`${Math.max(0, Math.round((1 - summary.used) * 100))}% of ${money(summary.budget)}${
            summary.daysLeft ? ` · ${summary.daysLeft} days to go` : ''
          }`}
          tone={summary.remaining < 0 ? 'bad' : 'muted'}
        />
        <StatCard
          label="Top category"
          value={summary.top?.name ?? '—'}
          note={
            summary.top
              ? `${money(summary.top.spent)} · ${(summary.top.share * 100).toFixed(1)}% of spending`
              : 'No spending yet'
          }
        />
        <StatCard
          label="Daily average"
          value={money(Math.round(summary.dailyAverage))}
          note={`Over ${summary.daysElapsed} days`}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-5 p-6">
          <h2 className="font-display text-lg font-semibold">Spending by category</h2>
          {byCategory.length ? (
            <CategoryDonut data={byCategory} total={summary.total} monthKey={monthKey} />
          ) : (
            <p className="text-muted">No spending in {formatMonth(monthKey)}.</p>
          )}
        </Card>
        <Card className="flex flex-col gap-5 p-6">
          <h2 className="font-display text-lg font-semibold">Last 6 months</h2>
          <MonthlyBars data={trend} monthKey={monthKey} />
        </Card>
      </div>

      <div className="flex flex-wrap gap-4">
        <Card className="flex min-w-0 flex-[2_1_520px] flex-col gap-4 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Recent expenses</h2>
            <Link to="/expenses" className="text-sm font-semibold">
              View all
            </Link>
          </div>
          {recent.length ? (
            <div
              className="overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label="Recent expenses table"
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Note</th>
                    <th scope="col" className="hidden sm:table-cell">
                      Category
                    </th>
                    <th scope="col">Date</th>
                    <th scope="col" className="!text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((e) => (
                    <tr key={e.id}>
                      <th scope="row" className="text-left font-medium">
                        {e.note || '—'}
                      </th>
                      <td className="hidden sm:table-cell">
                        <CategoryChip category={categoryById(e.categoryId)} />
                      </td>
                      <td className="whitespace-nowrap text-muted">{formatDate(e.date)}</td>
                      <td className="text-right font-semibold">
                        <ExpenseAmount expense={e} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted">No expenses this month.</p>
          )}
        </Card>

        <Card className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 p-6">
          <h2 className="font-display text-lg font-semibold">Budgets</h2>
          {budgets.length ? (
            budgets.map((b) => (
              <div key={b.id} className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{b.name}</span>
                  <span
                    className={
                      b.level === 'warn' ? 'font-semibold text-saffron-text' : 'text-muted'
                    }
                  >
                    {money(b.spent)} / {money(b.budget)}
                  </span>
                </div>
                <ProgressBar value={b.used} color={b.color} label={`${b.name} budget used`} />
              </div>
            ))
          ) : (
            <p className="text-muted">
              Set budgets on the <Link to="/categories">Categories</Link> page.
            </p>
          )}
        </Card>
      </div>
    </>
  );
}
