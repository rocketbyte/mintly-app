import { startOfWeek, startOfQuarter, startOfYear } from 'date-fns';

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

/** Start of the current week (Monday) → today, both inclusive. */
export function getThisWeekPeriod(now: Date = new Date()): DatePeriod {
  return { startDate: toIsoDate(startOfWeek(now, { weekStartsOn: 1 })), endDate: toIsoDate(now) };
}

/** First day of the current calendar quarter → today, both inclusive. */
export function getThisQuarterPeriod(now: Date = new Date()): DatePeriod {
  return { startDate: toIsoDate(startOfQuarter(now)), endDate: toIsoDate(now) };
}

/** Jan 1 of the current year → today, both inclusive. */
export function getThisYearPeriod(now: Date = new Date()): DatePeriod {
  return { startDate: toIsoDate(startOfYear(now)), endDate: toIsoDate(now) };
}

export type PeriodKey = 'thisWeek' | 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'thisYear' | 'last30' | 'last90';

export interface PeriodPreset {
  key: PeriodKey;
  label: string;
  build: (now?: Date) => DatePeriod;
}

export const PERIOD_PRESETS: PeriodPreset[] = [
  { key: 'thisWeek',    label: 'This week',    build: getThisWeekPeriod },
  { key: 'thisMonth',   label: 'This month',   build: getCurrentMonthPeriod },
  { key: 'lastMonth',   label: 'Last month',   build: getLastMonthPeriod },
  { key: 'thisQuarter', label: 'This quarter', build: getThisQuarterPeriod },
  { key: 'thisYear',    label: 'This year',    build: getThisYearPeriod },
  { key: 'last30',      label: 'Last 30 days', build: (now) => getLastNDaysPeriod(30, now) },
  { key: 'last90',      label: 'Last 90 days', build: (now) => getLastNDaysPeriod(90, now) },
];

export const DEFAULT_PERIOD_KEY: PeriodKey = 'thisMonth';

const presetOf = (key: PeriodKey): PeriodPreset => PERIOD_PRESETS.find((preset) => preset.key === key)!;

export function isPeriodKey(value: unknown): value is PeriodKey {
  return PERIOD_PRESETS.some((preset) => preset.key === value);
}

/** The dates a named period covers on the day of `now`. */
export function buildPeriod(key: PeriodKey, now: Date = new Date()): DatePeriod {
  return presetOf(key).build(now);
}

export function periodLabel(key: PeriodKey): string {
  return presetOf(key).label;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
