import { create } from 'zustand';
import { Transaction, Budget, Alert, PendingTransaction, ChatMessage, UserProfile } from '../types';
import { supabase } from '../lib/supabase';
import { CategoryKey } from '../constants/categories';
import { format, startOfMonth, endOfMonth } from 'date-fns';

interface AppState {
  // Auth
  user: UserProfile | null;
  session: any | null;

  // Data
  transactions: Transaction[];
  budget: Budget | null;
  alerts: Alert[];
  pending: PendingTransaction[];
  messages: ChatMessage[];

  // UI
  isDark: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: UserProfile | null) => void;
  setSession: (session: any) => void;
  setDark: (dark: boolean) => void;
  toggleDark: () => void;

  // Data actions
  fetchTransactions: () => Promise<void>;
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
  { id: 't13', user_id: 'mock', date: '2026-04-10', time: '11:00', merchant: 'Payroll — Acme Inc',    amount: 4820.00,  category: 'income',        source: 'email', account: 'Chase •4291', is_income: true, created_at: new Date().toISOString() },
  { id: 't14', user_id: 'mock', date: '2026-04-09', time: '09:15', merchant: 'Spotify',               amount: -11.99,   category: 'entertainment', source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't15', user_id: 'mock', date: '2026-04-08', time: '17:45', merchant: "Trader Joe's",          amount: -64.20,   category: 'groceries',     source: 'sms',   account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't16', user_id: 'mock', date: '2026-04-07', time: '13:30', merchant: 'Verizon Wireless',      amount: -78.00,   category: 'services',      source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't17', user_id: 'mock', date: '2026-04-06', time: '20:50', merchant: 'AMC Theatres',          amount: -32.00,   category: 'entertainment', source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
  { id: 't18', user_id: 'mock', date: '2026-04-05', time: '12:00', merchant: 'Joe & The Juice',       amount: -9.80,    category: 'food',          source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't19', user_id: 'mock', date: '2026-04-03', time: '10:00', merchant: 'Landlord — April Rent', amount: -2150.00, category: 'home',          source: 'email', account: 'Chase •4291', is_income: false, created_at: new Date().toISOString() },
  { id: 't20', user_id: 'mock', date: '2026-04-02', time: '14:20', merchant: 'One Medical',           amount: -199.00,  category: 'health',        source: 'email', account: 'Amex •1008', is_income: false, created_at: new Date().toISOString() },
];

const MOCK_PENDING: PendingTransaction[] = [
  { id: 'p1', user_id: 'mock', merchant: 'Claude Pro',    amount: -20.00, category: 'services',  confidence: 0.97, source: 'Gmail', when: '2 min ago', snippet: 'Your Anthropic receipt for $20.00' },
  { id: 'p2', user_id: 'mock', merchant: 'Citi Bike',     amount: -4.49,  category: 'transport', confidence: 0.92, source: 'SMS',   when: '1 hr ago',  snippet: 'Ride ended. $4.49 charged' },
  { id: 'p3', user_id: 'mock', merchant: "Ollie's Bar",   amount: -47.00, category: 'food',      confidence: 0.74, source: 'Gmail', when: '3 hr ago',  snippet: 'Thanks for dining with us!' },
];

const MOCK_ALERTS: Alert[] = [
  { id: 'a1', user_id: 'mock', kind: 'over',  title: 'Health is 75% over budget',  body: 'Equinox + One Medical pushed you past $437 of your $250 limit.',  read: false, created_at: new Date().toISOString() },
  { id: 'a2', user_id: 'mock', kind: 'large', title: 'Large charge: Equinox $215', body: 'Above your $150 single-charge threshold.',                        read: false, created_at: new Date().toISOString() },
  { id: 'a3', user_id: 'mock', kind: 'low',   title: 'Balance trending low',       body: "At current pace you'll dip below $400 by April 28.",              read: true,  created_at: new Date().toISOString() },
  { id: 'a4', user_id: 'mock', kind: 'tip',   title: 'Recurring subscriptions',    body: 'Netflix, Spotify & Claude Pro total $47.98/mo. Review?',          read: true,  created_at: new Date().toISOString() },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'c0',
    from: 'ai',
    text: "Good morning! You've spent $3,191 of your $3,800 April budget with 12 days remaining.\n\nHealth is over by $187 — mostly a one-time Equinox renewal. Want me to flag it as non-recurring so next month's report adjusts?",
    timestamp: new Date(),
  },
];

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  session: null,
  transactions: [],
  budget: null,
  alerts: [],
  pending: [],
  messages: INITIAL_MESSAGES,
  isDark: false,
  isLoading: false,

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setDark: (isDark) => set({ isDark }),
  toggleDark: () => set((s) => ({ isDark: !s.isDark })),

  initMockData: () => {
    set({
      transactions: MOCK_TRANSACTIONS,
      pending: MOCK_PENDING,
      alerts: MOCK_ALERTS,
      budget: {
        id: 'b1',
        user_id: 'mock',
        period_start: '2026-04-01',
        period_end: '2026-04-30',
        limit_amount: 3800,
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
      },
    });
  },

  fetchTransactions: async () => {
    const { user } = get();
    if (!user) { get().initMockData(); return; }
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false });
    if (data) set({ transactions: data });
  },

  fetchBudget: async () => {
    const { user } = get();
    if (!user) return;
    const now = new Date();
    const { data } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .lte('period_start', format(now, 'yyyy-MM-dd'))
      .gte('period_end', format(now, 'yyyy-MM-dd'))
      .single();
    if (data) set({ budget: data });
  },

  fetchAlerts: async () => {
    const { user } = get();
    if (!user) return;
    const { data } = await supabase
      .from('alerts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) set({ alerts: data });
  },

  fetchPending: async () => {
    const { user } = get();
    if (!user) return;
    const { data } = await supabase
      .from('pending_transactions')
      .select('*')
      .eq('user_id', user.id);
    if (data) set({ pending: data });
  },

  addTransaction: async (tx) => {
    const { user, transactions } = get();
    const newTx: Transaction = {
      ...tx,
      id: `t${Date.now()}`,
      user_id: user?.id ?? 'mock',
      created_at: new Date().toISOString(),
    };

    set({ transactions: [newTx, ...transactions] });

    if (user) {
      await supabase.from('transactions').insert(newTx);
    }
  },

  approvePending: async (id) => {
    const { pending } = get();
    const item = pending.find((p) => p.id === id);
    if (!item) return;

    await get().addTransaction({
      date: format(new Date(), 'yyyy-MM-dd'),
      merchant: item.merchant,
      amount: item.amount,
      category: item.category,
      source: item.source as any,
      is_income: item.amount > 0,
      ai_confidence: item.confidence,
    });

    set({ pending: pending.filter((p) => p.id !== id) });
    if (get().user) {
      await supabase.from('pending_transactions').delete().eq('id', id);
    }
  },

  rejectPending: async (id) => {
    set((s) => ({ pending: s.pending.filter((p) => p.id !== id) }));
    if (get().user) {
      await supabase.from('pending_transactions').delete().eq('id', id);
    }
  },

  markAlertRead: async (id) => {
    set((s) => ({ alerts: s.alerts.map((a) => a.id === id ? { ...a, read: true } : a) }));
    if (get().user) {
      await supabase.from('alerts').update({ read: true }).eq('id', id);
    }
  },

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
}));

// Derived selectors
export const selectTotalSpent = (txs: Transaction[]) =>
  txs.filter((t) => !t.is_income).reduce((sum, t) => sum + Math.abs(t.amount), 0);

export const selectByCategory = (txs: Transaction[]) => {
  const map: Record<string, number> = {};
  txs.filter((t) => !t.is_income).forEach((t) => {
    map[t.category] = (map[t.category] ?? 0) + Math.abs(t.amount);
  });
  return map;
};

export const selectUnreadAlerts = (alerts: Alert[]) =>
  alerts.filter((a) => !a.read).length;
