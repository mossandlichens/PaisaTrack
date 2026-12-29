import { Link } from 'react-router-dom';
import { useCategoryColor } from '../context/theme-context';
import Icon from './Icon';
import { useMoney } from '../context/settings-context';

export function Logo({ dark = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-saffron font-display text-xl font-bold text-[#16181D]"
      >
        ₹
      </div>
      <span className={`font-display text-xl font-bold ${dark ? 'text-white' : 'text-ink'}`}>
        PaisaTrack
      </span>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-[15px] text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </header>
  );
}

export function Card({ as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`rounded-[14px] border border-line bg-surface ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function StatCard({ label, value, note, tone = 'muted' }) {
  const toneClass = {
    muted: 'text-muted',
    good: 'text-brand-text font-semibold',
    warn: 'text-saffron-text font-semibold',
    bad: 'text-danger font-semibold',
  }[tone];
  return (
    <Card as="div" className="flex min-w-0 flex-col gap-2 p-4 sm:p-5">
      <span className="text-sm text-muted">{label}</span>
      <span
        className="break-words font-display text-2xl font-bold sm:text-3xl"
        data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {value}
      </span>
      {note && <span className={`text-[13px] ${toneClass}`}>{note}</span>}
    </Card>
  );
}

export function CategoryChip({ category }) {
  const categoryColor = useCategoryColor();
  if (!category) return <span className="text-muted">—</span>;
  const meta = categoryColor(category.color);
  return (
    <span
      className="inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold"
      style={{ background: meta.soft, color: meta.text }}
    >
      {category.name}
    </span>
  );
}

/** Small colour square for a category colour value (theme-aware). */
export function Swatch({ color, size = 12 }) {
  const fill = useCategoryColor()(color).fill;
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-[3px]"
      style={{ width: size, height: size, background: fill }}
    />
  );
}

/** Progress bar filled with a category colour value (theme-aware). */
export function ProgressBar({ value, color, label, height = 8 }) {
  const fill = useCategoryColor()(color).fill;
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className="rounded bg-line-soft"
      style={{ height }}
    >
      <div className="rounded" style={{ width: `${pct}%`, height, background: fill }} />
    </div>
  );
}

export function BudgetAlert({ alert, compact = false }) {
  const { money } = useMoney();
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-saffron-line bg-saffron-soft px-4 py-3.5 text-[15px] text-saffron-deep"
    >
      <Icon name="alert" size={20} />
      {compact ? (
        <span>
          <strong>
            {alert.name} at {Math.round(alert.used * 100)}%
          </strong>{' '}
          · {money(alert.remaining)} left
        </span>
      ) : (
        <span>
          <strong>
            {alert.name} is at {Math.round(alert.used * 100)}% of its budget.
          </strong>{' '}
          {money(alert.remaining)} left this month.
        </span>
      )}
    </div>
  );
}

export function ButtonLink({ to, icon, children, variant = 'primary', ...rest }) {
  return (
    <Link to={to} className={`btn btn-${variant}`} {...rest}>
      {icon && <Icon name={icon} strokeWidth={2.5} />}
      {children}
    </Link>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="max-w-md text-[15px] text-muted">{children}</p>
      {action}
    </Card>
  );
}

/** An expense's amount: its own currency first, and its value in the main currency below it. */
export function ExpenseAmount({ expense }) {
  const { money, currency } = useMoney();
  const { original } = expense;
  if (original.currency === currency) return <>{money(expense.amount)}</>;
  return (
    <>
      {money(original.amount, original.currency)}
      <span className="block text-xs font-normal text-muted">
        {expense.pending ? 'Converting…' : money(expense.amount)}
      </span>
    </>
  );
}

/** Tells the person when some totals leave out amounts that are not converted yet. */
export function ConversionNote({ count }) {
  if (!count) return null;
  return (
    <p
      role="status"
      className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted"
    >
      {count === 1 ? '1 expense is' : `${count} expenses are`} not converted to the main currency
      yet, so totals are estimates.
    </p>
  );
}
