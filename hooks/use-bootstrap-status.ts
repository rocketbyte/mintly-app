import { useMe, useTenant } from '@/hooks/use-me';
import { useWallets } from '@/hooks/use-wallets';
import {
  useBalance,
  useDashboardTransactions,
  useFixedExpensesSummary,
  useSpendingPace,
} from '@/hooks/use-balance';
import { useDashboardPeriod } from '@/hooks/use-dashboard-period';
import { useCurrentBudget } from '@/hooks/useBudget';
import { useAlertsQuery } from '@/hooks/use-alerts';
import { useAppStore } from '@/store';
import { resolveBootstrapPhase, type BootstrapPhase } from '@/hooks/bootstrap-phase';

export type { BootstrapPhase } from '@/hooks/bootstrap-phase';

/**
 * Drives the launch gate. Calling the required query hooks here both starts
 * them during the loading screen and observes their settle state; because React
 * Query dedupes by key, the dashboard reads the same cache entries when it
 * mounts, so nothing refetches and the first paint is already populated.
 *
 * The data-stage set mirrors exactly what the dashboard paints for the current
 * period (`use-dashboard-data`), so there is no post-reveal reflow.
 */
export function useBootstrapStatus(fontsLoaded: boolean): {
  phase: BootstrapPhase;
  ready: boolean;
} {
  const authStatus = useAppStore((s) => s.authStatus);
  const period = useDashboardPeriod();
  const prefsHydrated = useAppStore((s) => s.prefsHydrated);

  const me = useMe();
  const tenant = useTenant();
  const wallets = useWallets();

  const balance = useBalance(period);
  const dashboardTransactions = useDashboardTransactions(period);
  const budget = useCurrentBudget();
  const fixedExpenses = useFixedExpensesSummary();
  const spendingPace = useSpendingPace(period);
  const alerts = useAlertsQuery();

  return resolveBootstrapPhase({
    fontsLoaded,
    prefsHydrated,
    authStatus,
    me,
    walletStage: [tenant, wallets],
    dataStage: [balance, dashboardTransactions, budget, fixedExpenses, spendingPace, alerts],
  });
}
