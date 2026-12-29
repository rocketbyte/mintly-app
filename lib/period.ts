import type { Language } from '@/lib/i18n/languages';
import { DATE_LOCALES } from '@/lib/i18n/languages';

/** A calendar day, `YYYY-MM-DD`. Which day an instant falls on depends on the wallet's timezone. */
export type Day = string;

/** Both days are included. */
export interface DatePeriod {
  startDate: Day;
  endDate: Day;
}

const DAY_MS = 86_400_000;
const A_MONDAY = '2026-01-05';

const toUtc = (day: Day) => Date.parse(`${day}T00:00:00Z`);
const fromUtc = (ms: number): Day => new Date(ms).toISOString().slice(0, 10);

export const addDays = (day: Day, count: number): Day => fromUtc(toUtc(day) + count * DAY_MS);
export const daysBetween = (from: Day, to: Day): number => Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
export const monthOf = (day: Day): string => day.slice(0, 7);

export function isDay(value: unknown): value is Day {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toUtc(value);
  return !Number.isNaN(ms) && fromUtc(ms) === value;
}

/** First day of the month `count` months away. */
function firstOfMonth(day: Day, count = 0): Day {
  const [year, month] = day.split('-').map(Number);
  return fromUtc(Date.UTC(year, month - 1 + count, 1));
}

/** First day of the month `count` months from the one `day` is in. */
export const addMonths = firstOfMonth;

/** Every day of a month written `YYYY-MM`. */
export function monthPeriod(month: string): DatePeriod {
  const startDate = `${month}-01`;
  return { startDate, endDate: addDays(firstOfMonth(startDate, 1), -1) };
}

/** Days since Monday. */
export const weekdayOf = (day: Day): number => (new Date(toUtc(day)).getUTCDay() + 6) % 7;

export function daysInMonth(day: Day): number {
  return Number(addDays(firstOfMonth(day, 1), -1).slice(8));
}

// ---- instants ---------------------------------------------------------------

export function deviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

const dayFormats = new Map<string, Intl.DateTimeFormat>();

function dayFormat(timezone: string): Intl.DateTimeFormat {
  let found = dayFormats.get(timezone);
  if (!found) {
    const parts = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const;
    found = new Intl.DateTimeFormat('en-US', { ...parts, timeZone: timezone });
    dayFormats.set(timezone, found);
  }
  return found;
}

/** `[day, time]` of an instant as a clock in `timezone` shows it. */
function clockIn(timezone: string, instant: string | Date): [Day, string] {
  const text = dayFormat(timezone).format(new Date(instant));
  const [, month, day, year, time] = /(\d+)\/(\d+)\/(\d+),?\s+(\d+:\d+)/.exec(text)!;
  return [`${year}-${month}-${day}`, time];
}

export const dayIn = (timezone: string, instant: string | Date): Day => clockIn(timezone, instant)[0];
export const timeIn = (timezone: string, instant: string | Date): string => clockIn(timezone, instant)[1];

// ---- named periods ----------------------------------------------------------

export function getCurrentMonthPeriod(today: Day): DatePeriod {
  return { startDate: firstOfMonth(today), endDate: today };
}

export function getLastMonthPeriod(today: Day): DatePeriod {
  return { startDate: firstOfMonth(today, -1), endDate: addDays(firstOfMonth(today), -1) };
}

/** `count` days ending today, today included. */
export function getLastNDaysPeriod(count: number, today: Day): DatePeriod {
  return { startDate: addDays(today, 1 - count), endDate: today };
}

/** Since Monday. */
export function getThisWeekPeriod(today: Day): DatePeriod {
  return { startDate: addDays(today, -weekdayOf(today)), endDate: today };
}

const PRESETS = {
  thisMonth: getCurrentMonthPeriod,
  lastMonth: getLastMonthPeriod,
  thisWeek: getThisWeekPeriod,
  last7: (today: Day) => getLastNDaysPeriod(7, today),
  last30: (today: Day) => getLastNDaysPeriod(30, today),
  last90: (today: Day) => getLastNDaysPeriod(90, today),
  thisQuarter: (today: Day) => ({ startDate: firstOfMonth(today, -((Number(today.slice(5, 7)) - 1) % 3)), endDate: today }),
  thisYear: (today: Day) => ({ startDate: `${today.slice(0, 4)}-01-01`, endDate: today }),
} satisfies Record<string, (today: Day) => DatePeriod>;

export type PeriodKey = keyof typeof PRESETS;

/** In the order they are offered. Their names are under `periods` in the catalog. */
export const PERIOD_KEYS = Object.keys(PRESETS) as PeriodKey[];
export const DEFAULT_PERIOD_KEY: PeriodKey = 'thisMonth';

export function isPeriodKey(value: unknown): value is PeriodKey {
  return typeof value === 'string' && Object.hasOwn(PRESETS, value);
}

/** The dates a named period covers when it is `today`. */
export function buildPeriod(key: PeriodKey, today: Day): DatePeriod {
  return PRESETS[key](today);
}

// ---- text ---------------------------------------------------------------------

const day = (value: Day, language: Language, options: Intl.DateTimeFormatOptions) =>
  new Date(toUtc(value)).toLocaleDateString(DATE_LOCALES[language], { ...options, timeZone: 'UTC' });

/** `Dec 27` or `27 dic`; with the year when it is not this one. */
export function formatDay(value: Day, language: Language, today?: Day): string {
  const isThisYear = !today || value.slice(0, 4) === today.slice(0, 4);
  return day(value, language, { month: 'short', day: 'numeric', ...(!isThisYear && { year: 'numeric' }) });
}

/** `Sunday, December 27`; with the year when it is not this one. */
export function formatLongDay(value: Day, language: Language, today: Day): string {
  const isThisYear = value.slice(0, 4) === today.slice(0, 4);
  return day(value, language, { weekday: 'long', month: 'long', day: 'numeric', ...(!isThisYear && { year: 'numeric' }) });
}

/** `December 2026`. */
export const formatMonth = (value: Day, language: Language): string =>
  day(value, language, { month: 'long', year: 'numeric' });

/** `December`, for the middle of a sentence; with the year when it is not this one. */
export const formatMonthName = (value: Day, language: Language, today: Day): string =>
  day(value, language, { month: 'long', ...(value.slice(0, 4) !== today.slice(0, 4) && { year: 'numeric' }) });

/** `Dec`, or `Dec 2027`. */
export const formatShortMonth = (value: Day, language: Language, withYear = false): string =>
  day(value, language, { month: 'short', ...(withYear && { year: 'numeric' }) });

const ORDINALS: Record<number, string> = { 1: 'st', 2: 'nd', 3: 'rd' };

/** A day of any month: `5th` in English, `5` in Spanish. */
export function formatDayOfMonth(value: number, language: Language): string {
  if (language !== 'en') return String(value);
  const isTeen = value >= 11 && value <= 13;
  return `${value}${(!isTeen && ORDINALS[value % 10]) || 'th'}`;
}

/** `M`, `T`, `W`… from Monday. */
export const weekdayNames = (language: Language): string[] =>
  Array.from({ length: 7 }, (_, index) => day(addDays(A_MONDAY, index), language, { weekday: 'narrow' }));

/** The month alone for days of one month, else the range. */
export function describePeriod({ startDate, endDate }: DatePeriod, language: Language): string {
  if (monthOf(startDate) === monthOf(endDate) && startDate.endsWith('-01')) return formatMonth(startDate, language);
  return formatRange({ startDate, endDate }, language);
}

export function formatRange({ startDate, endDate }: DatePeriod, language: Language): string {
  return `${formatDay(startDate, language, endDate)} – ${formatDay(endDate, language)}`;
}
