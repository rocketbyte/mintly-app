import type {
  Alert,
  AuthStatus,
  Budget,
  ChatMessage,
  Me,
  PendingTransaction,
  Transaction,
  TransactionDraft,
  UserProfile,
} from '@/types';

export interface AuthSlice {
  user: UserProfile | null;
  me: Me | null;
  authStatus: AuthStatus;
  bootstrapAuth: () => () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export interface TransactionsSlice {
  transactions: Transaction[];
  transactionTotal: number;
  isFetchingMore: boolean;
  fetchTransactions: () => Promise<void>;
  fetchMoreTransactions: () => Promise<void>;
  addTransaction: (draft: TransactionDraft) => Promise<void>;
}

export interface BudgetSlice {
  budget: Budget | null;
  fetchBudget: () => Promise<void>;
}

export interface AlertsSlice {
  alerts: Alert[];
  fetchAlerts: () => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
}

export interface PendingSlice {
  pending: PendingTransaction[];
  fetchPending: () => Promise<void>;
  approvePending: (id: string) => Promise<void>;
  rejectPending: (id: string) => Promise<void>;
}

export interface ChatSlice {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingMessageId: string | null;
  addMessage: (message: ChatMessage) => void;
  sendMessage: (text: string) => Promise<void>;
  cancelStream: () => void;
}

export interface UiSlice {
  isDark: boolean;
  setDark: (isDark: boolean) => void;
  toggleDark: () => void;
}

export type RootState = AuthSlice &
  TransactionsSlice &
  BudgetSlice &
  AlertsSlice &
  PendingSlice &
  ChatSlice &
  UiSlice;
