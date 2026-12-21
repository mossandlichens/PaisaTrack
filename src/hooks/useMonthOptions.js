import { useMemo } from 'react';
import { currentMonthKey, monthKeyOf } from '../lib/format';

export function useMonthOptions(expenses) {
  return useMemo(() => {
    const keys = new Set([currentMonthKey(), ...expenses.map((e) => monthKeyOf(e.date))]);
    return [...keys].sort().reverse();
  }, [expenses]);
}
