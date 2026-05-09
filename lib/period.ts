export interface DatePeriod {
  startDate: string;
  endDate: string;
}

/** ISO date (YYYY-MM-DD) in the local timezone. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** First day of the current month → today, both inclusive. */
export function getCurrentMonthPeriod(now: Date = new Date()): DatePeriod {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return { startDate: toIsoDate(start), endDate: toIsoDate(now) };
}
