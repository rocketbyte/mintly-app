import type { AuthStatus, ChatMessage, Proposal, TransactionDraft } from '@/types';
import type { BudgetForm } from '@/lib/budget-form';
import type { PeriodKey } from '@/lib/period';
import type { TransactionFilters } from '@/lib/transaction-filters';
import type { Language } from '@/lib/i18n';

/**
 * The Zustand store holds CLIENT-only state. All server resources (me, tenant,
 * transactions, insights, alerts, budget, analyses, gmail status) live in the
 * TanStack Query cache and are read through hooks — see `hooks/use-*.ts`.
 */

export interface AuthSlice {
  authStatus: AuthStatus;
  /** The saved session is taking long to check; the launch screen says so. */
  isAuthSlow: boolean;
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
  /** The answer still arriving; null when there is none. */
  streamingMessageId: string | null;
  /** What is written and not sent, here or brought from another page. */
  chatDraft: string;
  setChatDraft: (text: string) => void;
  sendMessage: (text: string) => void;
  /** Asks again the question that an incomplete answer belongs to. */
  retryMessage: (answerId: string) => void;
  /** Saves a proposed transaction, once however often it is called. */
  saveProposal: (messageId: string, proposalId: string) => Promise<void>;
  markProposal: (messageId: string, proposalId: string, status: Proposal['status']) => void;
  cancelStream: () => void;
  /** Empties the conversation and stops a reply still arriving. */
  clearChat: () => void;
}

export type TransactionSheet =
  | { mode: 'add'; kind?: 'expense' | 'income'; draft?: TransactionDraft; proposal?: { messageId: string; proposalId: string } }
  | { mode: 'view' | 'edit'; id: string };

export interface Confirmation {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}

export type SpendingReading = 'all' | 'withoutCards' | 'withInterest';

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
  /** Selected window of Home, the dashboard and Analysis, by name (see `usePeriod` for its dates). */
  dashboardPeriodKey: PeriodKey;
  setDashboardPeriodKey: (key: PeriodKey) => void;
  /** How Spending counts a month. */
  spendingReading: SpendingReading;
  setSpendingReading: (reading: SpendingReading) => void;
  /** The month (`YYYY-MM`) chosen in Spending; null for the one of the period. */
  spendingMonth: string | null;
  setSpendingMonth: (month: string | null) => void;
  transactionFilters: TransactionFilters;
  setTransactionFilters: (change: Partial<TransactionFilters>) => void;
  /** The sheet for one transaction, which opens over any page; null when closed. */
  transactionSheet: TransactionSheet | null;
  openTransactionSheet: (sheet: TransactionSheet) => void;
  closeTransactionSheet: () => void;
  /** What is being asked before it is done; null when nothing is. */
  confirmation: Confirmation | null;
  setConfirmation: (confirmation: Confirmation | null) => void;
  /** The question of what to add is open. */
  isAdding: boolean;
  setAdding: (isAdding: boolean) => void;
  /** The card whose payment is being noted down; null when none is. */
  payingCardId: string | null;
  setPayingCard: (cardId: string | null) => void;
  /**
   * The one-time line that says where Plan is now. `new` until Spending is opened
   * on this device, `shown` during that visit, and `seen` from then on.
   */
  planMove: 'new' | 'shown' | 'seen';
  setPlanMove: (state: 'shown' | 'seen') => void;
  /** The budget and limits changed and not saved; null when nothing was. */
  planChanges: BudgetForm | null;
  setPlanChanges: (form: BudgetForm | null) => void;
  resetViewChoices: () => void;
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
