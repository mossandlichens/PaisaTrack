import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Card, EmptyState } from '../components/ui';
import { useData } from '../context/data-context';
import { useCategoryColor } from '../context/theme-context';
import { budgetStatus } from '../lib/calc';
import { PAYMENT_METHODS } from '../lib/constants';
import { CURRENCIES, currencySymbol, formatMoney } from '../lib/currency';
import { monthKeyOf, toISODate } from '../lib/format';
import { expenseCurrency } from '../lib/money';
import { validateExpense } from '../lib/validation';
import { useMoney } from '../context/settings-context';

export default function ExpenseForm() {
  const { money, currency: main } = useMoney();
  const { id } = useParams();
  const navigate = useNavigate();
  const { expenses, convertedExpenses, categories, accounts, addExpense, updateExpense } =
    useData();
  const categoryColor = useCategoryColor();
  const existing = id ? expenses.find((e) => e.id === id) : null;

  const [values, setValues] = useState(() => ({
    amount: existing ? String(existing.amount) : '',
    currency: existing ? expenseCurrency(existing) : main,
    // A saved rate only still applies if it was for the current main currency.
    rate: existing?.rate && existing.rateBase === main ? String(existing.rate) : '',
    categoryId: existing?.categoryId ?? '',
    date: existing?.date ?? toISODate(new Date()),
    paymentMethod: existing?.paymentMethod ?? 'UPI',
    accountId: existing?.accountId ?? '',
    note: existing?.note ?? '',
  }));
  const [errors, setErrors] = useState({});
  const refs = {
    amount: useRef(null),
    rate: useRef(null),
    categoryId: useRef(null),
    date: useRef(null),
  };
  const foreign = values.currency !== main;
  const rateNumber = Number(String(values.rate).replace(/,/g, ''));
  const typedAmount = Number(String(values.amount).replace(/,/g, ''));
  const converted = foreign && rateNumber > 0 && typedAmount > 0 ? typedAmount * rateNumber : null;

  const status = useMemo(
    () =>
      values.date
        ? budgetStatus(
            convertedExpenses.filter((e) => e.id !== id),
            categories,
            monthKeyOf(values.date),
          )
        : [],
    [convertedExpenses, categories, values.date, id],
  );
  const selected = status.find((s) => s.id === values.categoryId);

  if (id && !existing) {
    return (
      <EmptyState
        title="Expense not found"
        action={
          <Link to="/expenses" className="btn btn-secondary">
            Back to expenses
          </Link>
        }
      >
        This expense may have been deleted.
      </EmptyState>
    );
  }

  const set = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const found = validateExpense(values, values.currency, main);
    setErrors(found);
    const first = ['amount', 'rate', 'categoryId', 'date'].find((k) => found[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    const { rate, ...rest } = values;
    const data = {
      ...rest,
      amount: typedAmount,
      note: values.note.trim(),
      accountId: values.accountId || undefined,
      // The rate is only kept for a foreign currency, with the main currency it is a rate to.
      ...(foreign
        ? { rate: Number(String(rate).replace(/,/g, '')), rateBase: main }
        : { rate: undefined, rateBase: undefined }),
    };
    if (existing) updateExpense(existing.id, data);
    else addExpense(data);
    navigate('/expenses');
  };

  const title = existing ? 'Edit expense' : 'Add expense';

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <header className="flex items-center gap-2">
        <Link to={existing ? '/expenses' : '/'} aria-label="Back" className="icon-btn !text-ink">
          <Icon name="back" size={22} />
        </Link>
        <h1 className="font-display text-2xl font-bold">{title}</h1>
      </header>

      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        <Card as="div" className="flex flex-col items-center gap-1.5 p-5">
          <label htmlFor="amount" className="text-[13px] font-semibold text-muted">
            Amount
          </label>
          <div className="flex items-baseline gap-1 font-display">
            <span aria-hidden="true" className="text-3xl font-semibold text-muted">
              {currencySymbol(values.currency)}
            </span>
            <input
              ref={refs.amount}
              id="amount"
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              required
              aria-invalid={Boolean(errors.amount)}
              aria-describedby="amount-hint"
              placeholder="0"
              value={values.amount}
              onChange={(e) => set('amount', e.target.value)}
              className="w-44 rounded-md border-0 bg-transparent p-0 text-5xl font-bold text-ink placeholder:text-line-control"
            />
          </div>
          <span id="amount-hint" className={errors.amount ? 'error-text' : 'text-xs text-muted'}>
            {errors.amount ?? `Must be more than ${formatMoney(0, values.currency)}`}
          </span>
        </Card>

        <div className="flex flex-col gap-3">
          <label className="field-label">
            Currency
            <select
              name="currency"
              className="input min-h-[48px] rounded-xl"
              value={values.currency}
              onChange={(e) => set('currency', e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </label>
          {foreign && (
            <>
              <label className="field-label">
                {`Exchange rate: 1 ${values.currency} = ? ${main}`}
                <input
                  ref={refs.rate}
                  name="rate"
                  inputMode="decimal"
                  autoComplete="off"
                  className="input min-h-[48px] rounded-xl"
                  aria-invalid={Boolean(errors.rate)}
                  aria-describedby={errors.rate ? 'rate-error' : 'rate-hint'}
                  value={values.rate}
                  onChange={(e) => set('rate', e.target.value)}
                />
                {errors.rate && (
                  <span id="rate-error" className="error-text">
                    {errors.rate}
                  </span>
                )}
              </label>
              <p id="rate-hint" aria-live="polite" className="text-sm text-muted">
                {converted === null
                  ? `Enter the rate to see the amount in ${main}.`
                  : `That is ${money(converted)} in ${main}.`}
              </p>
            </>
          )}
        </div>

        <fieldset
          aria-describedby={
            errors.categoryId ? 'category-error' : selected ? 'category-hint' : undefined
          }
        >
          <legend className="mb-2.5 text-[13px] font-semibold text-muted">Category</legend>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((c, i) => {
              const active = values.categoryId === c.id;
              const meta = categoryColor(c.color);
              return (
                <button
                  key={c.id}
                  ref={i === 0 ? refs.categoryId : undefined}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('categoryId', c.id)}
                  className="min-h-[48px] rounded-xl border bg-surface px-2 text-sm"
                  style={
                    active
                      ? {
                          borderWidth: 2,
                          borderColor: meta.fill,
                          background: meta.soft,
                          color: meta.text,
                          fontWeight: 700,
                        }
                      : { borderColor: 'rgb(var(--c-line-control))', fontWeight: 500 }
                  }
                >
                  {c.name}
                </button>
              );
            })}
          </div>
          {errors.categoryId ? (
            <p id="category-error" className="error-text mt-2">
              {errors.categoryId}
            </p>
          ) : (
            selected &&
            selected.budget > 0 && (
              <p
                id="category-hint"
                className={`mt-2 text-xs font-semibold ${selected.remaining <= 0 ? 'text-danger' : selected.level === 'warn' ? 'text-saffron-text' : 'text-muted'}`}
              >
                {selected.name} budget: {money(Math.max(0, selected.remaining))} left this month
              </p>
            )
          )}
        </fieldset>

        <div className="flex gap-3">
          <label className="field-label flex-1">
            Date
            <input
              ref={refs.date}
              type="date"
              name="date"
              required
              className="input min-h-[48px] rounded-xl"
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
              value={values.date}
              onChange={(e) => set('date', e.target.value)}
            />
            {errors.date && (
              <span id="date-error" className="error-text">
                {errors.date}
              </span>
            )}
          </label>
          <label className="field-label flex-1">
            Payment
            <select
              name="paymentMethod"
              className="input min-h-[48px] rounded-xl"
              value={values.paymentMethod}
              onChange={(e) => set('paymentMethod', e.target.value)}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>

        {accounts.length > 0 && (
          <label className="field-label">
            Account
            <select
              name="accountId"
              className="input min-h-[48px] rounded-xl"
              value={values.accountId}
              onChange={(e) => set('accountId', e.target.value)}
            >
              <option value="">None</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="field-label">
          Note
          <textarea
            name="note"
            rows={3}
            maxLength={120}
            className="input resize-none rounded-xl py-3"
            value={values.note}
            onChange={(e) => set('note', e.target.value)}
          />
        </label>

        <div className="flex gap-2.5 pt-2">
          <Link
            to={existing ? '/expenses' : '/'}
            className="btn btn-secondary min-h-[52px] flex-1 rounded-xl text-base"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="btn btn-primary min-h-[52px] flex-[2] rounded-xl text-base font-bold"
          >
            {existing ? 'Save changes' : 'Save expense'}
          </button>
        </div>
      </form>
    </div>
  );
}
