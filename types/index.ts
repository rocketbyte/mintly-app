import { CategoryKey } from '../constants/categories';

export interface Transaction {
  id: string;
  user_id: string;
  date: string;
  time?: string;
  merchant: string;
  amount: number;
  category: CategoryKey;
  source: 'email' | 'sms' | 'manual' | 'chat';
  account?: string;
  note?: string;
  is_income: boolean;
  ai_confidence?: number;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  period_start: string;
  period_end: string;
  limit_amount: number;
  categories: BudgetCategory[];
}

export interface BudgetCategory {
  category: CategoryKey;
  budget: number;
  spent: number;
}

export interface Alert {
  id: string;
  user_id: string;
  kind: 'over' | 'large' | 'low' | 'tip';
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

export interface PendingTransaction {
  id: string;
  user_id: string;
  merchant: string;
  amount: number;
  category: CategoryKey;
  confidence: number;
  source: string;
  when: string;
  snippet: string;
  raw_email?: string;
}

export interface ChatMessage {
  id: string;
  from: 'user' | 'ai';
  text: string;
  timestamp: Date;
  receipt?: Partial<Transaction>;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  currency: string;
  budget_limit: number;
  notifications_enabled: boolean;
  email_sync_enabled: boolean;
}
