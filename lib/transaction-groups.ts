import { dayIn, type Day } from '@/lib/period';
import type { Transaction } from '@/types';

export type ListItem = { type: 'day'; day: Day } | { type: 'transaction'; transaction: Transaction; isFirst: boolean; isLast: boolean };

/** The rows of the list, with a heading before each day in the wallet's timezone. The first and the last of a day are the ends of its card. */
export function groupByDay(transactions: Transaction[], timezone: string): ListItem[] {
  const items: ListItem[] = [];
  let current: Day | null = null;
  const days = transactions.map((transaction) => dayIn(timezone, transaction.transactionDate));
  for (const [index, transaction] of transactions.entries()) {
    const day = days[index];
    if (day !== current) items.push({ type: 'day', day });
    items.push({ type: 'transaction', transaction, isFirst: day !== current, isLast: day !== days[index + 1] });
    current = day;
  }
  return items;
}
