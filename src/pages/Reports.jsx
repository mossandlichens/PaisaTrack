import { useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon';
import MonthSelect from '../components/MonthSelect';
import { useMonthOptions } from '../hooks/useMonthOptions';
import { Card, PageHeader, StatCard, Swatch } from '../components/ui';
import { useData } from '../context/data-context';
import { useCategoryColor } from '../context/theme-context';
import { budgetStatus, expensesInMonth, monthSummary, sortExpenses } from '../lib/calc';
import { fromCSV, toCSV } from '../lib/csv';
import { downloadText } from '../lib/download';
import { currentMonthKey, formatMonth } from '../lib/format';
import { useMoney } from '../context/settings-context';

export default function Reports() {
  const { money, currency } = useMoney();
  const { convertedExpenses: expenses, categories, importExpenses } = useData();
  const [monthKey, setMonthKey] = useState(currentMonthKey());
  const [importResult, setImportResult] = useState('');
  const fileInput = useRef(null);
  const categoryColor = useCategoryColor();
  const months = useMonthOptions(expenses);

  const summary = useMemo(
    () => monthSummary(expenses, categories, monthKey),
    [expenses, categories, monthKey],
  );
  const status = useMemo(
    () => budgetStatus(expenses, categories, monthKey),
    [expenses, categories, monthKey],
  );
  const usedUp = status.filter((s) => s.budget > 0 && s.level === 'full');
  const max = Math.max(1, ...status.map((s) => Math.max(s.budget, s.spent)));

  const exportCSV = () =>
    downloadText(
      `paisatrack-${monthKey}.csv`,
      toCSV(sortExpenses(expensesInMonth(expenses, monthKey), 'oldest'), categories, currency),
    );

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const { expenses: rows, skipped } = fromCSV(await file.text(), categories, currency);
    importExpenses(rows);
    setImportResult(
      `Imported ${rows.length} expense${rows.length === 1 ? '' : 's'}` +
        (skipped.length
          ? `; skipped ${skipped.length} (${skipped
              .slice(0, 3)
              .map((s) => `row ${s.row}: ${s.reason}`)
              .join('; ')})`
          : '.'),
    );
  };

  return (
    <>
      <PageHeader title="Monthly report" subtitle="Budget against actual spending, by category">
        <MonthSelect value={monthKey} onChange={setMonthKey} options={months} />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fileInput.current?.click()}
        >
          <Icon name="upload" />
          Import CSV
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={onImport}
          data-testid="csv-input"
        />
        <button
          type="button"
          className="btn btn-primary"
          onClick={exportCSV}
          disabled={!summary.count}
        >
          <Icon name="download" />
          Export CSV
        </button>
      </PageHeader>

      <p
        role="status"
        className={
          importResult
            ? 'rounded-xl bg-brand-soft px-4 py-3 text-[15px] text-brand-soft-text'
            : 'sr-only'
        }
      >
        {importResult}
      </p>

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Total spent"
          value={money(summary.total)}
          note={`${summary.count} expenses in ${formatMonth(monthKey).split(' ')[0]}`}
        />
        <StatCard
          label="Total budget"
          value={money(summary.budget)}
          note={`${categories.length} categories`}
        />
        <StatCard
          label={summary.remaining >= 0 ? 'Under budget by' : 'Over budget by'}
          value={money(Math.abs(summary.remaining))}
          note={`${(summary.used * 100).toFixed(1)}% of budget used`}
          tone={summary.remaining >= 0 ? 'good' : 'bad'}
        />
        <StatCard
          label="Budgets used up"
          value={`${usedUp.length} ${usedUp.length === 1 ? 'category' : 'categories'}`}
          note={
            usedUp.length ? usedUp.map((u) => u.name).join(', ') : 'All categories within budget'
          }
          tone={usedUp.length ? 'bad' : 'good'}
        />
      </section>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="flex min-w-0 flex-[1_1_440px] flex-col gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Budget vs actual</h2>
            <div aria-hidden="true" className="flex gap-4 text-[13px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-3.5 rounded-sm border border-dashed border-line-control bg-line-soft" />
                Budget
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-3.5 rounded-sm bg-muted" />
                Spent
              </span>
            </div>
          </div>
          <div
            role="img"
            aria-label={`Budget against spent: ${status.map((s) => `${s.name} ${money(s.spent)} of ${money(s.budget)}`).join(', ')}`}
            className="flex flex-col gap-4"
          >
            {status.map((s) => (
              <div key={s.id} className="flex items-center gap-3.5">
                <span className="w-20 text-sm font-semibold">{s.name}</span>
                <div className="relative h-[26px] flex-1">
                  <div
                    className="absolute left-0 top-0 h-[26px] rounded-md border border-dashed border-line-control bg-line-soft"
                    style={{ width: `${(s.budget / max) * 100}%` }}
                  />
                  <div
                    className="absolute left-0 top-[5px] h-4 rounded"
                    style={{
                      width: `${(s.spent / max) * 100}%`,
                      background: categoryColor(s.color).fill,
                    }}
                  />
                </div>
                <span className="w-32 text-right text-[13px] text-muted">
                  <strong className="text-ink">{money(s.spent)}</strong> / {money(s.budget)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card
          className="min-w-0 flex-[1_1_520px] overflow-x-auto"
          tabIndex={0}
          aria-labelledby="breakdown-title"
        >
          <h2 id="breakdown-title" className="px-6 pb-3 pt-6 font-display text-lg font-semibold">
            Category breakdown
          </h2>
          <table className="data-table min-w-[480px]">
            <thead>
              <tr>
                <th scope="col" className="w-[28%]">
                  Category
                </th>
                <th scope="col" className="w-[18%] !text-right">
                  Budget
                </th>
                <th scope="col" className="w-[18%] !text-right">
                  Spent
                </th>
                <th scope="col" className="w-[20%] !text-right">
                  Remaining
                </th>
                <th scope="col" className="w-[16%] !text-right">
                  Used
                </th>
              </tr>
            </thead>
            <tbody>
              {status.map((s) => (
                <tr key={s.id}>
                  <th scope="row" className="text-left font-semibold">
                    <span className="inline-flex items-center gap-2.5">
                      <Swatch color={s.color} />
                      {s.name}
                    </span>
                  </th>
                  <td className="text-right">{money(s.budget)}</td>
                  <td className="text-right">{money(s.spent)}</td>
                  <td
                    className={`text-right ${s.remaining < 0 ? 'font-semibold text-danger' : ''}`}
                  >
                    {money(s.remaining)}
                  </td>
                  <td
                    className={`text-right font-semibold ${s.level === 'full' ? 'text-danger' : s.level === 'warn' ? 'text-saffron-text' : ''}`}
                  >
                    {s.budget ? `${Math.round(s.used * 100)}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="border-t-2 border-line px-4 py-3.5 text-left font-bold">
                  Total
                </th>
                <td className="border-t-2 border-line px-4 py-3.5 text-right font-bold">
                  {money(summary.budget)}
                </td>
                <td className="border-t-2 border-line px-4 py-3.5 text-right font-bold">
                  {money(summary.total)}
                </td>
                <td className="border-t-2 border-line px-4 py-3.5 text-right font-bold">
                  {money(summary.remaining)}
                </td>
                <td className="border-t-2 border-line px-4 py-3.5 text-right font-bold">
                  {Math.round(summary.used * 100)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </Card>
      </div>
    </>
  );
}
