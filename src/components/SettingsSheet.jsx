import { useEffect, useRef } from 'react';
import Icon from './Icon';
import ThemeSwitch from './ThemeSwitch';
import CurrencySelect from './CurrencySelect';
import AppVersion from './AppVersion';

/** Mobile settings in a native modal <dialog>: focus is trapped and returns to the trigger. */
export default function SettingsSheet({ open, onClose }) {
  const ref = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      returnFocus.current?.focus?.();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="settings-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="mb-0 mt-auto w-full max-w-none rounded-t-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-5 p-5 pb-8">
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="font-display text-xl font-semibold">
            Settings
          </h2>
          <button
            type="button"
            className="icon-btn !text-ink"
            aria-label="Close settings"
            onClick={onClose}
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <CurrencySelect />
        <ThemeSwitch />
        <AppVersion className="text-muted" />
      </div>
    </dialog>
  );
}
