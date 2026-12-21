import { formatMonth } from '../lib/format';

export default function MonthSelect({ value, onChange, options }) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      Month
      <select className="input w-auto" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((key) => (
          <option key={key} value={key}>
            {formatMonth(key)}
          </option>
        ))}
      </select>
    </label>
  );
}
