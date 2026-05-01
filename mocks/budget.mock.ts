import type { Budget } from '@/types';

export const MOCK_BUDGET: Budget = {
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
