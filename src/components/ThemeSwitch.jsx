import { useId } from 'react';
import { useTheme } from '../context/theme-context';

const OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/**
 * System / Light / Dark as a radio group, so screen readers announce the current choice.
 * `onSidebar` styles it for the dark sidebar.
 */
export default function ThemeSwitch({ onSidebar = false }) {
  const { theme, setTheme } = useTheme();
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend
        className={`mb-2 text-[13px] font-semibold ${onSidebar ? 'text-sidebar-text' : 'text-muted'}`}
      >
        Theme
      </legend>
      <div
        className={`flex gap-1 rounded-xl p-1 ${onSidebar ? 'bg-sidebar-2' : 'border border-line bg-paper'}`}
      >
        {OPTIONS.map((o) => {
          const checked = theme === o.value;
          const style = checked
            ? onSidebar
              ? 'bg-white font-semibold text-[#16181D]'
              : 'bg-brand font-semibold text-on-brand'
            : onSidebar
              ? 'text-sidebar-text hover:text-white'
              : 'text-ink hover:bg-surface';
          return (
            <label
              key={o.value}
              className={`flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg px-2 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 ${
                onSidebar
                  ? 'has-[:focus-visible]:outline-[#F08A4B]'
                  : 'has-[:focus-visible]:outline-[rgb(var(--c-focus))]'
              } ${style}`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => setTheme(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
