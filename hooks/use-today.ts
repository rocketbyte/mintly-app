import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { toIsoDate } from '@/lib/period';

const CHECK_MS = 60_000;

/** Today as a local YYYY-MM-DD that moves on while the app stays open past midnight. */
export function useToday(): string {
  const [today, setToday] = useState(() => toIsoDate(new Date()));

  useEffect(() => {
    const update = () => setToday(toIsoDate(new Date()));
    const timer = setInterval(update, CHECK_MS);
    // Timers pause while the device sleeps or the tab is hidden.
    const subscription = AppState.addEventListener('change', update);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return today;
}
