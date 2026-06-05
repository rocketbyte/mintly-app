import { useEffect, useState } from 'react';

/**
 * Returns a copy of `value` that only updates after `delayMs` has elapsed
 * without further changes. Used to debounce the transactions search input so
 * each keystroke doesn't fire its own server request.
 */
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
