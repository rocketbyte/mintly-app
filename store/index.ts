import { create } from 'zustand';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  type User as FirebaseUser,
} from 'firebase/auth';
import { Platform } from 'react-native';
import {
  AuthStatus,
  type Transaction,
  type Budget,
  type Alert,
  type PendingTransaction,
  type ChatMessage,
  type UserProfile,
  type TransactionDraft,
} from '@/types';
import { apiClient } from '@/lib/api-client';
import { getAuthClient } from '@/lib/firebase';
import * as ApiService from '@/services';
import {
  MOCK_TRANSACTIONS,
  MOCK_PENDING,
  MOCK_ALERTS,
  MOCK_BUDGET,
  INITIAL_MESSAGES,
} from '@/mocks';

const PAGE_SIZE = 50;

interface AppState {
  user: UserProfile | null;
  authStatus: AuthStatus;
  transactions: Transaction[];
  transactionTotal: number;
  isFetchingMore: boolean;
  budget: Budget | null;
  alerts: Alert[];
  pending: PendingTransaction[];
  messages: ChatMessage[];
  isDark: boolean;
  isLoading: boolean;

  setUser: (user: UserProfile | null) => void;
  setDark: (dark: boolean) => void;
  toggleDark: () => void;

  bootstrapAuth: () => () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  fetchTransactions: () => Promise<void>;
  fetchMoreTransactions: () => Promise<void>;
  fetchBudget: () => Promise<void>;
  fetchAlerts: () => Promise<void>;
  fetchPending: () => Promise<void>;
  addTransaction: (tx: TransactionDraft) => Promise<void>;
  approvePending: (id: string) => Promise<void>;
  rejectPending: (id: string) => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
  addMessage: (msg: ChatMessage) => void;
  initMockData: () => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function hasApiAccess(): boolean {
  return apiClient.hasAuth();
}

async function loadOrProvisionTenant(fbUser: FirebaseUser): Promise<UserProfile> {
  try {
    return await ApiService.getTenant();
  } catch (err: any) {
    if (err?.status !== 404) throw err;
    return ApiService.upsertTenant({
      email: fbUser.email ?? '',
      full_name: fbUser.displayName ?? undefined,
      currency: 'USD',
      budget_limit: 0,
      notifications_enabled: true,
      email_sync_enabled: false,
    });
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authStatus: AuthStatus.Unknown,
  transactions: [],
  transactionTotal: 0,
  isFetchingMore: false,
  budget: null,
  alerts: [],
  pending: [],
  messages: INITIAL_MESSAGES,
  isDark: false,
  isLoading: false,

  setUser: (user) => set({ user }),

  setDark: (isDark) => set({ isDark }),
  toggleDark: () => set((s) => ({ isDark: !s.isDark })),

  bootstrapAuth: () => {
    let authClient;
    try {
      authClient = getAuthClient();
    } catch (e) {
      console.error('[auth] Firebase failed to initialize — falling back to unauthenticated', e);
      set({ authStatus: AuthStatus.Unauthenticated });
      return () => {};
    }
    // Hard fallback: if Firebase never fires onAuthStateChanged within 5s
    // (network blocked, SDK hung, etc.), drop to unauthenticated so the UI shows.
    const timeoutId = setTimeout(() => {
      if (get().authStatus === AuthStatus.Unknown) {
        console.warn('[auth] onAuthStateChanged timeout — forcing unauthenticated');
        set({ authStatus: AuthStatus.Unauthenticated });
      }
    }, 5000);
    const unsubscribe = onAuthStateChanged(authClient, async (fbUser) => {
      clearTimeout(timeoutId);
      if (fbUser) {
        apiClient.setTokenProvider(() => fbUser.getIdToken());
        try {
          const profile = await loadOrProvisionTenant(fbUser);
          set({ user: profile, authStatus: AuthStatus.Authenticated });
          await Promise.all([
            get().fetchTransactions(),
            get().fetchBudget(),
            get().fetchAlerts(),
            get().fetchPending(),
          ]);
        } catch (e) {
          console.warn('[auth] failed to load tenant profile', e);
          set({ user: null, authStatus: AuthStatus.Authenticated });
        }
      } else {
        apiClient.setTokenProvider(null);
        set({
          user: null,
          authStatus: AuthStatus.Unauthenticated,
          transactions: [],
          transactionTotal: 0,
          budget: null,
          alerts: [],
          pending: [],
        });
      }
    });
    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  },

  signIn: async (email, password) => {
    await signInWithEmailAndPassword(getAuthClient(), email.trim(), password);
  },

  signUp: async (email, password, fullName) => {
    const cred = await createUserWithEmailAndPassword(getAuthClient(), email.trim(), password);
    if (fullName) {
      await updateProfile(cred.user, { displayName: fullName });
    }
  },

  signInWithGoogle: async () => {
    if (Platform.OS !== 'web') {
      throw new Error('Google sign-in on native is not yet configured. Use email/password for now.');
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(getAuthClient(), provider);
  },

  signOut: async () => {
    await fbSignOut(getAuthClient());
  },

  initMockData: () => set({
    transactions: MOCK_TRANSACTIONS,
    pending: MOCK_PENDING,
    alerts: MOCK_ALERTS,
    budget: MOCK_BUDGET,
  }),

  fetchTransactions: async () => {
    if (!hasApiAccess()) { get().initMockData(); return; }
    try {
      const { transactions, total } = await ApiService.getTransactions({ limit: PAGE_SIZE, offset: 0 });
      set({ transactions, transactionTotal: total });
    } catch {
      get().initMockData();
    }
  },

  fetchMoreTransactions: async () => {
    const { transactions, transactionTotal, isFetchingMore } = get();
    if (!hasApiAccess() || isFetchingMore || transactions.length >= transactionTotal) return;
    set({ isFetchingMore: true });
    try {
      const { transactions: more, total } = await ApiService.getTransactions({
        limit: PAGE_SIZE,
        offset: transactions.length,
      });
      set((s) => ({ transactions: [...s.transactions, ...more], transactionTotal: total }));
    } catch {
      // keep existing
    } finally {
      set({ isFetchingMore: false });
    }
  },

  fetchBudget: async () => {
    if (!hasApiAccess()) return;
    try {
      const budget = await ApiService.getCurrentBudget();
      if (budget) set({ budget });
    } catch {
      // keep existing
    }
  },

  fetchAlerts: async () => {
    if (!hasApiAccess()) return;
    try {
      const alerts = await ApiService.getAlerts();
      set({ alerts });
    } catch {
      // keep existing
    }
  },

  fetchPending: async () => {
    if (!hasApiAccess()) return;
    try {
      const pending = await ApiService.getPending();
      set({ pending });
    } catch {
      // keep existing
    }
  },

  addTransaction: async (tx) => {
    const { user, transactions } = get();
    const optimistic: Transaction = {
      ...tx,
      id: `tmp_${Date.now()}`,
      user_id: user?.id ?? 'local',
      created_at: new Date().toISOString(),
    };
    set({ transactions: [optimistic, ...transactions] });

    if (hasApiAccess()) {
      try {
        const saved = await ApiService.createTransaction(tx);
        set((s) => ({
          transactions: s.transactions.map((t) => t.id === optimistic.id ? saved : t),
        }));
      } catch {
        // keep optimistic entry
      }
    }
  },

  approvePending: async (id) => {
    const { pending } = get();
    set({ pending: pending.filter((p) => p.id !== id) });

    if (!hasApiAccess()) {
      const item = pending.find((p) => p.id === id);
      if (item) {
        await get().addTransaction({
          date: new Date().toISOString().split('T')[0],
          merchant: item.merchant,
          amount: item.amount,
          category: item.category,
          source: item.source as any,
          is_income: item.amount > 0,
          ai_confidence: item.confidence,
        });
      }
      return;
    }

    try {
      const transaction = await ApiService.approvePending(id);
      set((s) => ({ transactions: [transaction, ...s.transactions] }));
    } catch {
      // pending already removed, transaction not persisted — acceptable
    }
  },

  rejectPending: async (id) => {
    set((s) => ({ pending: s.pending.filter((p) => p.id !== id) }));
    if (hasApiAccess()) {
      try { await ApiService.rejectPending(id); } catch { /* local removal already applied */ }
    }
  },

  markAlertRead: async (id) => {
    set((s) => ({ alerts: s.alerts.map((a) => a.id === id ? { ...a, read: true } : a) }));
    if (hasApiAccess()) {
      try { await ApiService.markAlertRead(id); } catch { /* local update already applied */ }
    }
  },

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
}));

// ── Derived selectors ─────────────────────────────────────────────────────────

export const selectTotalSpent = (txs: Transaction[]) =>
  txs.filter((t) => !t.is_income).reduce((sum, t) => sum + Math.abs(t.amount), 0);

export const selectByCategory = (txs: Transaction[]) =>
  txs.filter((t) => !t.is_income).reduce<Record<string, number>>((map, t) => {
    map[t.category] = (map[t.category] ?? 0) + Math.abs(t.amount);
    return map;
  }, {});

export const selectUnreadAlerts = (alerts: Alert[]) =>
  alerts.filter((a) => !a.read).length;
