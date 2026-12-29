import { useId } from 'react';
import { useSettings } from '../context/settings-context';
import { CURRENCIES, currencySymbol } from '../lib/currency';

/** The main currency picker. `onSidebar` styles it for the dark sidebar. */
export default function CurrencySelect({ onSidebar = false }) {
  const { currency, setCurrency, isDetected } = useSettings();
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={`text-[13px] font-semibold ${onSidebar ? 'text-sidebar-text' : 'text-muted'}`}
      >
        Currency
      </label>
      <select
        id={id}
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        aria-describedby={`${id}-hint`}
        className={`input rounded-xl ${onSidebar ? '!border-white/25 !bg-sidebar-2 !text-white' : ''}`}
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {currencySymbol(c.code)} {c.code} · {c.name}
          </option>
        ))}
      </select>
      <span
        id={`${id}-hint`}
        className={`text-xs ${onSidebar ? 'text-sidebar-text' : 'text-muted'}`}
      >
        {isDetected ? 'Chosen from your browser' : 'Your choice'}
      </span>
    </div>
  );
}
