import type { CategoryKey } from '@/constants/categories';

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
