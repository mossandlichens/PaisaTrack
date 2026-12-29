import { useSettings } from '../context/settings-context';
import { CURRENCIES } from '../lib/currency';

/** Said once when the currency was picked from the browser and is not rupees. */
export default function CurrencyNotice() {
  const { currency, showCurrencyNotice, dismissNotice } = useSettings();
  if (!showCurrencyNotice) return null;
  const name = CURRENCIES.find((c) => c.code === currency)?.name ?? currency;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
      <p className="flex-1 basis-64">
        Amounts are shown in {name} ({currency}), chosen from your browser&apos;s time zone and
        language. You can change the currency in Settings.
      </p>
      <button type="button" className="btn btn-secondary" onClick={dismissNotice}>
        Got it
      </button>
    </div>
  );
}
