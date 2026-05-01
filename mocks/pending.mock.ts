import type { PendingTransaction } from '@/types';

export const MOCK_PENDING: PendingTransaction[] = [
  { id: 'p1', user_id: 'mock', merchant: 'Claude Pro',  amount: -20.00, category: 'services',  confidence: 0.97, source: 'Gmail', when: '2 min ago', snippet: 'Your Anthropic receipt for $20.00' },
  { id: 'p2', user_id: 'mock', merchant: 'Citi Bike',   amount: -4.49,  category: 'transport', confidence: 0.92, source: 'SMS',   when: '1 hr ago',  snippet: 'Ride ended. $4.49 charged' },
  { id: 'p3', user_id: 'mock', merchant: "Ollie's Bar", amount: -47.00, category: 'food',      confidence: 0.74, source: 'Gmail', when: '3 hr ago',  snippet: 'Thanks for dining with us!' },
];
