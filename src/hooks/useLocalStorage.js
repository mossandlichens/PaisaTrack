import { useCallback, useEffect, useState } from 'react';

function read(key, initial) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return initial;
    const parsed = JSON.parse(raw);
    return parsed ?? initial;
  } catch {
    return initial;
  }
}

/** useState that persists as JSON in localStorage; falls back to `initial` on empty or invalid data. */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => read(key, initial));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: keep working in memory.
    }
  }, [key, value]);

  const reset = useCallback(() => setValue(initial), [initial]);
  return [value, setValue, reset];
}
