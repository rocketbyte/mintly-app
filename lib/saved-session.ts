import { DEFAULT_PERIOD_KEY, isPeriodKey, type PeriodKey } from '@/lib/period';
import {
  DATE_FILTER_OPTIONS,
  DEFAULT_TRANSACTION_FILTERS,
  TYPE_FILTER_OPTIONS,
  type TransactionFilters,
} from '@/lib/transaction-filters';
import { ChatAuthor, type ChatMessage } from '@/types/chat.types';

/**
 * View choices that survive a refresh of the web app. They live in the tab's
 * `sessionStorage`, so a new visit starts with the defaults. Native apps have
 * no such storage and no refresh: there every launch is a new visit.
 */
export interface SavedSession {
  /** Whose choices these are, so another account never gets them. */
  userId: string | null;
  dashboardPeriodKey: PeriodKey;
  transactionFilters: TransactionFilters;
  messages: ChatMessage[];
  /** Page to open after sign-in. */
  returnTo: string | null;
}

const STORAGE_KEY = 'mintly.session';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The address when sign-in can lead to it, else null. `/` is also the sign-in page's own address. */
export function toReturnPath(href: unknown): string | null {
  if (typeof href !== 'string' || !/^\/[^/\\?#]/.test(href)) return null;
  return href;
}

function parseFilters(value: unknown): TransactionFilters {
  const saved = isRecord(value) ? value : {};
  const defaults = DEFAULT_TRANSACTION_FILTERS;
  return {
    date: DATE_FILTER_OPTIONS.find((option) => option.id === saved.date)?.id ?? defaults.date,
    category: typeof saved.category === 'string' && saved.category ? saved.category : defaults.category,
    type: TYPE_FILTER_OPTIONS.find((option) => option.id === saved.type)?.id ?? defaults.type,
    search: typeof saved.search === 'string' ? saved.search : defaults.search,
  };
}

function parseReceipt(value: unknown): ChatMessage['receipt'] {
  if (!isRecord(value) || typeof value.merchant !== 'string' || typeof value.amount !== 'number') return undefined;
  const category = typeof value.category === 'string' ? value.category : undefined;
  return { merchant: value.merchant, amount: value.amount, category } as ChatMessage['receipt'];
}

function parseMessage(value: unknown): ChatMessage[] {
  if (!isRecord(value)) return [];
  const { id, from, text } = value;
  const timestamp = new Date(value.timestamp as string);
  if (typeof id !== 'string' || typeof text !== 'string' || Number.isNaN(timestamp.getTime())) return [];
  if (from !== ChatAuthor.User && from !== ChatAuthor.Ai) return [];
  const receipt = parseReceipt(value.receipt);
  // A reply that the refresh cut off before its first word would be an empty bubble.
  if (!text && !receipt) return [];
  return [{ id, from, text, timestamp, ...(receipt && { receipt }) }];
}

/** Reads saved text, replacing anything missing or malformed with its default. */
export function parseSavedSession(raw: string | null): SavedSession {
  let saved: unknown;
  try {
    saved = JSON.parse(raw ?? '{}');
  } catch {
    saved = {};
  }
  const session = isRecord(saved) ? saved : {};
  return {
    userId: typeof session.userId === 'string' ? session.userId : null,
    dashboardPeriodKey: isPeriodKey(session.dashboardPeriodKey) ? session.dashboardPeriodKey : DEFAULT_PERIOD_KEY,
    transactionFilters: parseFilters(session.transactionFilters),
    messages: Array.isArray(session.messages) ? session.messages.flatMap(parseMessage) : [],
    returnTo: toReturnPath(session.returnTo),
  };
}

/** Null outside a browser, and where the browser blocks storage (the getter throws). */
function sessionStore(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

export function readSavedSession(): SavedSession {
  return parseSavedSession(sessionStore()?.getItem(STORAGE_KEY) ?? null);
}

export function writeSavedSession(session: SavedSession): void {
  try {
    sessionStore()?.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch (error) {
    // Storage is full: the app keeps working, only a refresh would lose the latest changes.
    console.warn('[session] could not save the view state', error);
  }
}
