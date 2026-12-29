import { useCallback, useMemo } from 'react';
import { SettingsContext } from './settings-context';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { detectCurrency, isSupportedCurrency } from '../lib/currency';

export const SETTINGS_KEY = 'paisatrack.settings';

/**
 * App settings. The main currency is the one the user chose, else the one detected from the
 * browser (language region, then time zone). Only a manual choice is stored, so a detected
 * currency is never mistaken for a decision.
 */
export function SettingsProvider({ children, detected = detectCurrency }) {
  const [stored, setStored] = useLocalStorage(SETTINGS_KEY, {});
  const detectedCurrency = useMemo(() => detected(), [detected]);
  const chosen = isSupportedCurrency(stored.currency) ? stored.currency : null;
  const currency = chosen ?? detectedCurrency;

  const setCurrency = useCallback(
    (code) => isSupportedCurrency(code) && setStored((s) => ({ ...s, currency: code })),
    [setStored],
  );
  const dismissNotice = useCallback(
    () => setStored((s) => ({ ...s, currencyNoticeSeen: true })),
    [setStored],
  );

  const value = useMemo(
    () => ({
      currency,
      detectedCurrency,
      isDetected: !chosen,
      setCurrency,
      // Rupees are what the app always showed, so only another detected currency needs a word.
      showCurrencyNotice: !chosen && !stored.currencyNoticeSeen && detectedCurrency !== 'INR',
      dismissNotice,
    }),
    [currency, detectedCurrency, chosen, setCurrency, stored.currencyNoticeSeen, dismissNotice],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
