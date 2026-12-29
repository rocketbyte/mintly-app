import { useMe, useTenant } from '@/hooks/use-me';
import { useWallets } from '@/hooks/use-wallets';
import { useAppStore } from '@/store';
import { resolveBootstrapPhase, type BootstrapPhase } from '@/hooks/bootstrap-phase';

export type { BootstrapPhase } from '@/hooks/bootstrap-phase';

/**
 * Drives the launch screen. It waits for who the user is and which wallet they
 * see; each page then shows its own loading state.
 */
export function useBootstrapStatus(fontsLoaded: boolean): { phase: BootstrapPhase; ready: boolean } {
  const authStatus = useAppStore((s) => s.authStatus);
  const prefsHydrated = useAppStore((s) => s.prefsHydrated);
  const me = useMe();
  const tenant = useTenant();
  const wallets = useWallets();

  return resolveBootstrapPhase({
    fontsLoaded,
    prefsHydrated,
    authStatus,
    me,
    walletStage: [tenant, wallets],
    dataStage: [],
  });
}
