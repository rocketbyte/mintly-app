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

/**
 * UTC date string (YYYY-MM-DD) for yesterday. Mirrors the backend's run default
 * (`/api/analyses/run`) so a daily-analysis run and its date-scoped poll target
 * the same unique `(userId, analysisDate)` row.
 */
export function utcYesterdayDate(now: Date = new Date()): string {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Local-TZ date string (YYYY-MM-DD) for a UTC ISO instant. Used to
 * group/filter transactions by "the user's calendar day" without ever
 * leaking server TZ into the UI.
 */
export function localDateOf(utcInstant: string): string {
  return toIsoDate(new Date(utcInstant));
}

/** Local-TZ time-of-day (HH:MM) for a UTC ISO instant. */
export function localTimeOf(utcInstant: string): string {
  const d = new Date(utcInstant);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** First day of the current month → today, both inclusive. */
export function getCurrentMonthPeriod(now: Date = new Date()): DatePeriod {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return { startDate: toIsoDate(start), endDate: toIsoDate(now) };
}

/** First → last day of the previous calendar month. */
export function getLastMonthPeriod(now: Date = new Date()): DatePeriod {
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
}

/** Trailing N days ending today (inclusive). */
export function getLastNDaysPeriod(days: number, now: Date = new Date()): DatePeriod {
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  return { startDate: toIsoDate(start), endDate: toIsoDate(now) };
}

/** Jan 1 of the current year → today. */
export function getYearToDatePeriod(now: Date = new Date()): DatePeriod {
  const start = new Date(now.getFullYear(), 0, 1);
  return { startDate: toIsoDate(start), endDate: toIsoDate(now) };
}

export interface PeriodPreset {
  key: 'thisMonth' | 'lastMonth' | 'last30' | 'last90' | 'ytd';
  label: string;
  build: (now?: Date) => DatePeriod;
}

export const PERIOD_PRESETS: PeriodPreset[] = [
  { key: 'thisMonth', label: 'This month',  build: getCurrentMonthPeriod },
  { key: 'lastMonth', label: 'Last month',  build: getLastMonthPeriod },
  { key: 'last30',    label: 'Last 30 days', build: (now) => getLastNDaysPeriod(30, now) },
  { key: 'last90',    label: 'Last 90 days', build: (now) => getLastNDaysPeriod(90, now) },
  { key: 'ytd',       label: 'Year to date', build: getYearToDatePeriod },
];

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Returns the matching preset label, or a compact "MMM D — MMM D" range. */
export function describePeriod(period: DatePeriod, now: Date = new Date()): string {
  const matched = PERIOD_PRESETS.find((preset) => {
    const candidate = preset.build(now);
    return candidate.startDate === period.startDate && candidate.endDate === period.endDate;
  });
  if (matched) return matched.label;

  return `${formatShortDate(period.startDate)} — ${formatShortDate(period.endDate)}`;
}

/** Long header label, e.g. "April 2026". Falls back to compact range if not a single calendar month. */
export function describePeriodLong(period: DatePeriod): string {
  const start = parseIsoDate(period.startDate);
  const end = parseIsoDate(period.endDate);
  const sameMonth =
    start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();
  if (sameMonth) {
    return `${MONTH_LABELS[start.getMonth()]} ${start.getFullYear()}`;
  }
  return `${formatShortDate(period.startDate)} — ${formatShortDate(period.endDate)}`;
}

function formatShortDate(iso: string): string {
  const d = parseIsoDate(iso);
  return `${MONTH_LABELS[d.getMonth()]} ${d.getDate()}`;
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
