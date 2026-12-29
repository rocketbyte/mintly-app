import { dayIn, type Day } from '@/lib/period';
import type { Transaction } from '@/types';

export type ListItem = { type: 'day'; day: Day } | { type: 'transaction'; transaction: Transaction; isFirst: boolean };

/** The rows of the list, with a heading before each day in the wallet's timezone. The first of a day has no line above it. */
export function groupByDay(transactions: Transaction[], timezone: string): ListItem[] {
  const items: ListItem[] = [];
  let current: Day | null = null;
  for (const transaction of transactions) {
    const day = dayIn(timezone, transaction.transactionDate);
    if (day !== current) items.push({ type: 'day', day });
    items.push({ type: 'transaction', transaction, isFirst: day !== current });
    current = day;
  }
  return items;
}
