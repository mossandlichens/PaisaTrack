import { createContext, useContext } from 'react';
import { currencySymbol, formatMoney } from '../lib/currency';

export const SettingsContext = createContext(null);

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}

/** Money in the main currency: `money(1200)` -> "₹1,200"; `money(25, 'USD')` -> "$25.00". */
export function useMoney() {
  const { currency } = useSettings();
  return {
    currency,
    symbol: currencySymbol(currency),
    money: (amount, code = currency) => formatMoney(amount, code),
  };
}
