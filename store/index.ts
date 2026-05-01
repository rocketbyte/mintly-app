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
import { Transaction, Budget, Alert, PendingTransaction, ChatMessage, UserProfile } from '../types';
import { apiClient } from '../lib/api-client';
import { getAuthClient } from '../lib/firebase';
import * as ApiService from '../services/api.service';

const PAGE_SIZE = 50;

export type AuthStatus = 'unknown' | 'unauthenticated' | 'authenticated';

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
  addTransaction: (tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  approvePending: (id: string) => Promise<void>;
  rejectPending: (id: string) => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
  addMessage: (msg: ChatMessage) => void;
  initMockData: () => void;
}

// ── Mock data (fallback when no backend is reachable) ─────────────────────────

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1',  user_id: 'mock', date: '2026-04-18', time: '08:14', merchant: 'Blue Bottle Coffee',    amount: -6.75,    category: 'food',          source: 'email', account: 'Chase •4291', note: 'Oat latte', is_income: false, created_at: new Date().toISOString() },
  { id: 't2',  user_id: 'mock', date: '2026-04-18', time: '07:02', merchant: 'Lyft',                  amount: -18.40,   category: 'transport',     source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't3',  user_id: 'mock', date: '2026-04-17', time: '19:45', merchant: 'Whole Foods Market',    amount: -142.18,  category: 'groceries',     source: 'sms',   account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't4',  user_id: 'mock', date: '2026-04-17', time: '14:22', merchant: 'CVS Pharmacy',          amount: -23.50,   category: 'health',        source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't5',  user_id: 'mock', date: '2026-04-16', time: '09:00', merchant: 'Con Edison',            amount: -89.44,   category: 'services',      source: 'email', account: 'Chase •4291', note: 'Electric bill', is_income: false, created_at: new Date().toISOString() },
  { id: 't6',  user_id: 'mock', date: '2026-04-15', time: '20:11', merchant: 'Netflix',               amount: -15.99,   category: 'entertainment', source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't7',  user_id: 'mock', date: '2026-04-15', time: '12:30', merchant: 'Sweetgreen',            amount: -14.25,   category: 'food',          source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't8',  user_id: 'mock', date: '2026-04-14', time: '18:04', merchant: 'Uniqlo',                amount: -87.30,   category: 'shopping',      source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't9',  user_id: 'mock', date: '2026-04-14', time: '08:50', merchant: 'MTA',                   amount: -2.90,    category: 'transport',     source: 'sms',   account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't10', user_id: 'mock', date: '2026-04-13', time: '22:00', merchant: 'Equinox',               amount: -215.00,  category: 'health',        source: 'email', account: 'Amex •1008', note: 'Monthly membership', is_income: false, created_at: new Date().toISOString() },
  { id: 't11', user_id: 'mock', date: '2026-04-12', time: '19:20', merchant: 'Rossa Osteria',         amount: -68.50,   category: 'food',          source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't12', user_id: 'mock', date: '2026-04-11', time: '15:10', merchant: 'Amazon',                amount: -42.99,   category: 'shopping',      source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't13', user_id: 'mock', date: '2026-04-10', time: '11:00', merchant: 'Payroll — Acme Inc',    amount: 4820.00,  category: 'income',        source: 'email', account: 'Chase •4291', is_income: true,  created_at: new Date().toISOString() },
  { id: 't14', user_id: 'mock', date: '2026-04-09', time: '09:15', merchant: 'Spotify',               amount: -11.99,   category: 'entertainment', source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't15', user_id: 'mock', date: '2026-04-08', time: '17:45', merchant: "Trader Joe's",          amount: -64.20,   category: 'groceries',     source: 'sms',   account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't16', user_id: 'mock', date: '2026-04-07', time: '13:30', merchant: 'Verizon Wireless',      amount: -78.00,   category: 'services',      source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't17', user_id: 'mock', date: '2026-04-06', time: '20:50', merchant: 'AMC Theatres',          amount: -32.00,   category: 'entertainment', source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't18', user_id: 'mock', date: '2026-04-05', time: '12:00', merchant: 'Joe & The Juice',       amount: -9.80,    category: 'food',          source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't19', user_id: 'mock', date: '2026-04-03', time: '10:00', merchant: 'Landlord — April Rent', amount: -2150.00, category: 'home',          source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't20', user_id: 'mock', date: '2026-04-02', time: '14:20', merchant: 'One Medical',           amount: -199.00,  category: 'health',        source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
];

const MOCK_PENDING: PendingTransaction[] = [
  { id: 'p1', user_id: 'mock', merchant: 'Claude Pro',  amount: -20.00, category: 'services',  confidence: 0.97, source: 'Gmail', when: '2 min ago', snippet: 'Your Anthropic receipt for $20.00' },
  { id: 'p2', user_id: 'mock', merchant: 'Citi Bike',   amount: -4.49,  category: 'transport', confidence: 0.92, source: 'SMS',   when: '1 hr ago',  snippet: 'Ride ended. $4.49 charged' },
  { id: 'p3', user_id: 'mock', merchant: "Ollie's Bar", amount: -47.00, category: 'food',      confidence: 0.74, source: 'Gmail', when: '3 hr ago',  snippet: 'Thanks for dining with us!' },
];

const MOCK_ALERTS: Alert[] = [
  { id: 'a1', user_id: 'mock', kind: 'over',  title: 'Health is 75% over budget',  body: 'Equinox + One Medical pushed you past $437 of your $250 limit.',  read: false, created_at: new Date().toISOString() },
  { id: 'a2', user_id: 'mock', kind: 'large', title: 'Large charge: Equinox $215', body: 'Above your $150 single-charge threshold.',                        read: false, created_at: new Date().toISOString() },
  { id: 'a3', user_id: 'mock', kind: 'low',   title: 'Balance trending low',       body: "At current pace you'll dip below $400 by April 28.",              read: true,  created_at: new Date().toISOString() },
  { id: 'a4', user_id: 'mock', kind: 'tip',   title: 'Recurring subscriptions',    body: 'Netflix, Spotify & Claude Pro total $47.98/mo. Review?',          read: true,  created_at: new Date().toISOString() },
];

const MOCK_BUDGET: Budget = {
  id: 'b1',
  user_id: 'mock',
  period_start: '2026-04-01',
  period_end: '2026-04-30',
  limit_amount: 180000,
  categories: [
    { category: 'home',          budget: 2150, spent: 2150.00 },
    { category: 'food',          budget: 400,  spent: 299.30 },
    { category: 'groceries',     budget: 350,  spent: 206.38 },
    { category: 'health',        budget: 250,  spent: 437.50 },
    { category: 'transport',     budget: 120,  spent: 25.79 },
    { category: 'services',      budget: 200,  spent: 187.44 },
    { category: 'entertainment', budget: 120,  spent: 59.98 },
    { category: 'shopping',      budget: 200,  spent: 130.29 },
  ],
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'c0',
    from: 'ai',
    text: "Good morning! You've spent $3,191 of your $180,000 April budget with 12 days remaining.\n\nHealth is over by $187 — mostly a one-time Equinox renewal. Want me to flag it as non-recurring so next month's report adjusts?",
    timestamp: new Date(),
  },
];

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
  authStatus: 'unknown',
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
      set({ authStatus: 'unauthenticated' });
      return () => {};
    }
    // Hard fallback: if Firebase never fires onAuthStateChanged within 5s
    // (network blocked, SDK hung, etc.), drop to unauthenticated so the UI shows.
    const timeoutId = setTimeout(() => {
      if (get().authStatus === 'unknown') {
        console.warn('[auth] onAuthStateChanged timeout — forcing unauthenticated');
        set({ authStatus: 'unauthenticated' });
      }
    }, 5000);
    const unsubscribe = onAuthStateChanged(authClient, async (fbUser) => {
      clearTimeout(timeoutId);
      if (fbUser) {
        apiClient.setTokenProvider(() => fbUser.getIdToken());
        try {
          const profile = await loadOrProvisionTenant(fbUser);
          set({ user: profile, authStatus: 'authenticated' });
          await Promise.all([
            get().fetchTransactions(),
            get().fetchBudget(),
            get().fetchAlerts(),
            get().fetchPending(),
          ]);
        } catch (e) {
          console.warn('[auth] failed to load tenant profile', e);
          set({ user: null, authStatus: 'authenticated' });
        }
      } else {
        apiClient.setTokenProvider(null);
        set({
          user: null,
          authStatus: 'unauthenticated',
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
