import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useWalletSettings } from '@/hooks/use-me';
import { dayIn, type Day } from '@/lib/period';

const CHECK_MS = 60_000;

/** Today in the wallet's timezone. It moves on while the app stays open past midnight. */
export function useToday(): Day {
  const { timezone } = useWalletSettings();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = setInterval(update, CHECK_MS);
    // Timers pause while the device sleeps or the tab is hidden.
    const subscription = AppState.addEventListener('change', update);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return dayIn(timezone, now);
}
