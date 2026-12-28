import type { AuthStatus, ChatMessage } from '@/types';
import type { PeriodKey } from '@/lib/period';
import type { TransactionFilters } from '@/lib/transaction-filters';
import type { Language } from '@/lib/i18n';

/**
 * The Zustand store holds CLIENT-only state. All server resources (me, tenant,
 * transactions, balance, alerts, budget, analyses, gmail status) live in the
 * TanStack Query cache and are read through hooks — see `hooks/use-*.ts`.
 */

export interface AuthSlice {
  authStatus: AuthStatus;
  /** Firebase uid the saved view state belongs to. */
  userId: string | null;
  /** Page a signed-out visitor asked for, opened after sign-in. */
  returnTo: string | null;
  /** Remembers the requested page, unless the visitor got here by signing out. */
  setReturnTo: (href: string | null) => void;
  /** True from a sign-out until the next sign-in or launch. */
  hasSignedOut: boolean;
  bootstrapAuth: () => () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export interface ChatSlice {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingMessageId: string | null;
  addMessage: (message: ChatMessage) => void;
  sendMessage: (text: string) => Promise<void>;
  cancelStream: () => void;
  /** Empties the conversation and stops a reply still arriving. */
  clearChat: () => void;
}

export interface UiSlice {
  /**
   * True once the persisted theme/language and the tab's saved session have been read
   * (or immediately when storage is unavailable). The launch gate waits on this
   * so the first painted frame is already in the correct theme and language —
   * no light→dark or wrong-language flash. See `createUiSlice`.
   */
  prefsHydrated: boolean;
  isDark: boolean;
  setDark: (isDark: boolean) => void;
  /**
   * Active UI language. Initialized from the device locale (falling back to
   * English) and overridden by the saved per-account preference once `/me`
   * loads — see `useSyncLanguage`. Persistence lives on the backend, not here.
   */
  language: Language;
  setLanguage: (language: Language) => void;
  /** Selected dashboard window by name (see `useDashboardPeriod` for its dates); drives the dashboard/balance query keys. */
  dashboardPeriodKey: PeriodKey;
  setDashboardPeriodKey: (key: PeriodKey) => void;
  transactionFilters: TransactionFilters;
  setTransactionFilters: (change: Partial<TransactionFilters>) => void;
  resetViewChoices: () => void;
  /**
   * Transaction-option explanations the user has already seen this session.
   * Session-only (not persisted) — clears on app close so it informs once,
   * then stays out of the way. Keyed by option type.
   */
  seenExplanations: Record<string, boolean>;
  markExplanationSeen: (key: string) => void;
}

export interface WalletSlice {
  /** Acting wallet id; null = the user's own wallet (no X-Wallet-Id header). */
  activeWalletId: string | null;
  setActiveWallet: (walletId: string | null) => void;
  /** True once the saved choice has been read; wallet data waits for it. */
  walletHydrated: boolean;
  /** Back to the own wallet, on this device too — for sign-out. */
  forgetWallet: () => void;
}

export type RootState = AuthSlice & ChatSlice & UiSlice & WalletSlice;
