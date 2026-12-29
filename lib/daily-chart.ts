import { addDays, addMonths, weekdayOf, type DatePeriod } from '@/lib/period';
import type { DailyTotals } from '@/types';

export interface SpendingBar extends DatePeriod {
  expenses: number;
}

/** More bars than this cannot be told apart, or touched, on a phone. */
const MAX_BARS = 31;

/** A bar for each day; for each week or month when the period has too many days. */
export function spendingBars(daily: DailyTotals[]): SpendingBar[] {
  const byDay = daily.map(({ date, expenses }) => ({ startDate: date, endDate: date, expenses }));
  if (byDay.length <= MAX_BARS) return byDay;
  const byWeek = grouped(byDay, (day) => addDays(day, -weekdayOf(day)));
  return byWeek.length <= MAX_BARS ? byWeek : grouped(byDay, (day) => addMonths(day, 0));
}

function grouped(days: SpendingBar[], groupOf: (day: string) => string): SpendingBar[] {
  const groups = new Map<string, SpendingBar>();
  for (const { startDate, endDate, expenses } of days) {
    const key = groupOf(startDate);
    const group = groups.get(key);
    if (group) {
      group.endDate = endDate;
      group.expenses = Math.round((group.expenses + expenses) * 100) / 100;
    } else {
      groups.set(key, { startDate, endDate, expenses });
    }
  }
  return [...groups.values()];
}
