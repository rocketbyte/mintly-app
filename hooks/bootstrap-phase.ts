import { AuthStatus } from '@/types/auth.types';

/** Coarse launch stages surfaced to the loading screen, in order. */
export type BootstrapPhase =
  | 'preparing'
  | 'validating-session'
  | 'loading-wallet'
  | 'loading-data'
  | 'ready';

/** A settled query has either succeeded or failed — it is no longer pending. */
export interface SettledFlags {
  isSuccess: boolean;
  isError: boolean;
}

const settled = (q: SettledFlags): boolean => q.isSuccess || q.isError;

/**
 * Pure phase reducer over the launch inputs — no React, so it is unit-testable
 * without a renderer. Kept separate from the hook that supplies the inputs.
 *
 * The gate opens (`ready`) when:
 *  - the session is unauthenticated (the auth stack needs no data), or
 *  - `/me` errored (a broken session must not hang the spinner — route gating /
 *    401 handling takes over), or
 *  - every required first-paint query has settled (succeeded or failed).
 */
export function resolveBootstrapPhase(input: {
  fontsLoaded: boolean;
  /** Persisted theme/language read from storage — gates first paint so it's in the right skin. */
  prefsHydrated: boolean;
  authStatus: AuthStatus;
  me: SettledFlags;
  /** Identity-stage dependents (tenant, wallets). */
  walletStage: SettledFlags[];
  /** Dashboard first-paint dependents (balance, transactions, budget, …). */
  dataStage: SettledFlags[];
}): { phase: BootstrapPhase; ready: boolean } {
  if (!input.fontsLoaded || !input.prefsHydrated) return { phase: 'preparing', ready: false };
  if (input.authStatus === AuthStatus.Unknown) {
    return { phase: 'validating-session', ready: false };
  }
  if (input.authStatus === AuthStatus.Unauthenticated) {
    return { phase: 'ready', ready: true };
  }

  // Authenticated. A hard `/me` failure means there is no session to build on —
  // open the gate rather than spin forever on a stage that can never settle.
  if (input.me.isError) return { phase: 'ready', ready: true };

  const walletStageReady = settled(input.me) && input.walletStage.every(settled);
  if (!walletStageReady) return { phase: 'loading-wallet', ready: false };

  if (!input.dataStage.every(settled)) return { phase: 'loading-data', ready: false };

  return { phase: 'ready', ready: true };
}
