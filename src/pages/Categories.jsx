import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import { Card, PageHeader, ProgressBar, Swatch } from '../components/ui';
import { useData } from '../context/data-context';
import { useCategoryColor } from '../context/theme-context';
import { budgetStatus } from '../lib/calc';
import { CATEGORY_COLORS } from '../lib/constants';
import { currentMonthKey } from '../lib/format';
import { validateCategory } from '../lib/validation';
import { useMoney } from '../context/settings-context';

const EMPTY = { name: '', monthlyBudget: '', color: CATEGORY_COLORS[1].value };

export default function Categories() {
  const { money, symbol } = useMoney();
  const { convertedExpenses: expenses, categories, addCategory, updateCategory } = useData();
  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const categoryColor = useCategoryColor();

  const status = useMemo(
    () => budgetStatus(expenses, categories, currentMonthKey()),
    [expenses, categories],
  );
  const totalBudget = categories.reduce((t, c) => t + (Number(c.monthlyBudget) || 0), 0);
  const editing = categories.find((c) => c.id === editingId);
  const newBudget = Number(String(values.monthlyBudget).replace(/,/g, '')) || 0;
  const projected = totalBudget - (Number(editing?.monthlyBudget) || 0) + newBudget;

  const startEdit = (c) => {
    setEditingId(c.id);
    setValues({ name: c.name, monthlyBudget: String(c.monthlyBudget ?? ''), color: c.color });
    setErrors({});
    setMessage('');
    document.getElementById('category-name')?.focus();
  };
  const reset = () => {
    setEditingId(null);
    setValues(EMPTY);
    setErrors({});
  };
  const onSubmit = (e) => {
    e.preventDefault();
    const found = validateCategory(values, categories, editingId);
    setErrors(found);
    if (Object.keys(found).length) return;
    const data = { name: values.name.trim(), monthlyBudget: newBudget, color: values.color };
    if (editingId) {
      updateCategory(editingId, data);
      setMessage(`${data.name} updated.`);
    } else {
      addCategory(data);
      setMessage(`${data.name} added.`);
    }
    reset();
  };

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle={`${categories.length} categories · Monthly budgets total ${money(totalBudget)}`}
      />
      <p role="status" className="sr-only">
        {message}
      </p>

      <div className="flex flex-wrap items-start gap-6">
        <section
          aria-label="Your categories"
          className="grid min-w-0 flex-[2_1_560px] grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4"
        >
          {status.map((c) => {
            const meta = categoryColor(c.color);
            const pct = Math.round(c.used * 100);
            return (
              <Card as="article" key={c.id} className="flex flex-col gap-3.5 p-5">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-[10px]"
                    style={{ background: meta.soft }}
                  >
                    <Swatch color={c.color} size={14} />
                  </span>
                  <h2 className="flex-1 font-display text-lg font-semibold">{c.name}</h2>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Edit ${c.name}`}
                    onClick={() => startEdit(c)}
                  >
                    <Icon name="edit" />
                  </button>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl font-bold">{money(c.spent)}</span>
                  <span className="text-sm text-muted">
                    {c.budget ? `of ${money(c.budget)}` : 'No budget'}
                  </span>
                </div>
                <ProgressBar value={c.used} color={c.color} label={`${c.name} budget used`} />
                <span
                  className={`text-[13px] ${
                    c.level === 'full'
                      ? 'font-semibold text-danger'
                      : c.level === 'warn'
                        ? 'font-semibold text-saffron-text'
                        : 'text-muted'
                  }`}
                >
                  {!c.budget
                    ? 'Set a budget to track this category'
                    : c.level === 'full'
                      ? c.remaining < 0
                        ? `Over budget by ${money(-c.remaining)}`
                        : 'Budget fully used'
                      : `${pct}% used · ${money(c.remaining)} left`}
                </span>
              </Card>
            );
          })}
        </section>

        <Card className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 p-6">
          <h2 className="font-display text-lg font-semibold">
            {editing ? `Edit ${editing.name}` : 'Add a category'}
          </h2>
          <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="field-label">
              Name
              <input
                id="category-name"
                className="input"
                required
                maxLength={30}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'name-error' : undefined}
                value={values.name}
                onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              />
              {errors.name && (
                <span id="name-error" className="error-text">
                  {errors.name}
                </span>
              )}
            </label>
            <label className="field-label">
              Monthly budget
              <span className="relative block">
                <span
                  aria-hidden="true"
                  className="absolute left-3 top-[11px] text-[15px] font-medium text-muted"
                >
                  {symbol}
                </span>
                <input
                  className="input"
                  style={{ paddingLeft: 20 + symbol.length * 9 }}
                  inputMode="decimal"
                  aria-invalid={Boolean(errors.monthlyBudget)}
                  aria-describedby={errors.monthlyBudget ? 'budget-error' : undefined}
                  value={values.monthlyBudget}
                  onChange={(e) => setValues((v) => ({ ...v, monthlyBudget: e.target.value }))}
                />
              </span>
              {errors.monthlyBudget && (
                <span id="budget-error" className="error-text">
                  {errors.monthlyBudget}
                </span>
              )}
            </label>
            <fieldset>
              <legend className="mb-2 text-[13px] font-semibold text-muted">Colour</legend>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_COLORS.map((c) => {
                  const active = values.color === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      aria-label={c.name}
                      aria-pressed={active}
                      onClick={() => setValues((v) => ({ ...v, color: c.value }))}
                      className="h-11 w-11 rounded-[10px]"
                      style={{
                        background: categoryColor(c.value).fill,
                        border: active
                          ? '3px solid rgb(var(--c-ink))'
                          : '1px solid rgb(var(--c-line-control))',
                      }}
                    />
                  );
                })}
              </div>
            </fieldset>
            <p className="rounded-[10px] bg-paper p-3 text-[13px] text-muted">
              Total budgets will become {money(projected)} a month.
            </p>
            <div className="flex gap-2">
              {editing && (
                <button type="button" className="btn btn-secondary flex-1" onClick={reset}>
                  Cancel
                </button>
              )}
              <button type="submit" className="btn btn-primary flex-[2]">
                {editing ? 'Save category' : 'Add category'}
              </button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
