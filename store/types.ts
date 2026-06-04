import type { AuthStatus, ChatMessage } from '@/types';
import type { DatePeriod } from '@/lib/period';

/**
 * The Zustand store holds CLIENT-only state. All server resources (me, tenant,
 * transactions, balance, alerts, budget, analyses, gmail status) live in the
 * TanStack Query cache and are read through hooks — see `hooks/use-*.ts`.
 */

export interface AuthSlice {
  authStatus: AuthStatus;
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
}

export interface UiSlice {
  isDark: boolean;
  setDark: (isDark: boolean) => void;
  toggleDark: () => void;
  /** Selected dashboard window; drives the dashboard/balance query keys. */
  dashboardPeriod: DatePeriod;
  setDashboardPeriod: (period: DatePeriod) => void;
}

export type RootState = AuthSlice & ChatSlice & UiSlice;
