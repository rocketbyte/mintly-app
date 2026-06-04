import type {
  Alert,
  AuthStatus,
  Balance,
  ChatMessage,
  Me,
  SupportedCategory,
  Transaction,
  TransactionDraft,
  TransactionUpdate,
  UserProfile,
} from '@/types';
import type { DatePeriod } from '@/lib/period';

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
  supportedCategories: SupportedCategory[];
  fetchTransactions: () => Promise<void>;
  fetchMoreTransactions: () => Promise<void>;
  fetchSupportedCategories: () => Promise<void>;
  addTransaction: (draft: TransactionDraft) => Promise<void>;
  updateTransaction: (id: string, patch: TransactionUpdate) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
}

export interface AlertsSlice {
  alerts: Alert[];
  fetchAlerts: () => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
}

export interface DashboardSlice {
  dashboardPeriod: DatePeriod;
  dashboardTransactions: Transaction[];
  balance: Balance | null;
  setDashboardPeriod: (period: DatePeriod) => void;
  fetchDashboard: () => Promise<void>;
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
  AlertsSlice &
  DashboardSlice &
  ChatSlice &
  UiSlice;
