import { DEFAULT_PERIOD_KEY, isPeriodKey, type PeriodKey } from '@/lib/period';
import { parseTransactionFilters, type TransactionFilters } from '@/lib/transaction-filters';
import { ChatAuthor, type ChatFailure, type ChatMessage, type Proposal } from '@/types/chat.types';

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
  /** The answer that was still arriving when this was saved. */
  streamingMessageId?: string | null;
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

const PROPOSAL_STATUSES: Proposal['status'][] = ['open', 'saving', 'saved', 'dismissed', 'refused', 'unsure'];

function parseProposal(value: unknown): Proposal[] {
  if (!isRecord(value) || typeof value.id !== 'string' || !isRecord(value.transaction)) return [];
  const { merchant, amount, currency, transactionDate, category, transactionType } = value.transaction;
  const isComplete =
    typeof amount === 'number' &&
    [merchant, currency, transactionDate, category, transactionType].every((part) => typeof part === 'string');
  const status = PROPOSAL_STATUSES.find((known) => known === value.status);
  if (!isComplete || !status) return [];
  const transaction = value.transaction as unknown as Proposal['transaction'];
  // Nobody was left to hear whether the save worked.
  return [{ id: value.id, transaction, status: status === 'saving' ? 'unsure' : status }];
}

function parseFailure(value: unknown): ChatFailure | undefined {
  if (!isRecord(value) || typeof value.code !== 'string' || typeof value.status !== 'number') return undefined;
  const resetsAt = typeof value.resetsAt === 'string' ? value.resetsAt : undefined;
  return { code: value.code, status: value.status, ...(resetsAt && { resetsAt }) };
}

function parseMessage(value: unknown, streamingId: unknown): ChatMessage[] {
  if (!isRecord(value)) return [];
  const { id, from, text } = value;
  const timestamp = new Date(value.timestamp as string);
  if (typeof id !== 'string' || typeof text !== 'string' || Number.isNaN(timestamp.getTime())) return [];
  if (from !== ChatAuthor.User && from !== ChatAuthor.Ai) return [];
  const proposals = Array.isArray(value.proposals) ? value.proposals.flatMap(parseProposal) : [];
  // A refresh cuts an answer short like a lost connection does.
  const failure = id === streamingId ? { code: 'stopped', status: 0 } : parseFailure(value.failure);
  if (!text && proposals.length === 0 && !failure) return [];
  return [{ id, from, text, timestamp, ...(proposals.length > 0 && { proposals }), ...(failure && { failure }) }];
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
    transactionFilters: parseTransactionFilters(session.transactionFilters),
    messages: Array.isArray(session.messages) ? session.messages.flatMap((message) => parseMessage(message, session.streamingMessageId)) : [],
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

/** Null removes it, so nothing of the user stays in the browser. */
export function writeSavedSession(session: SavedSession | null): void {
  try {
    if (session) sessionStore()?.setItem(STORAGE_KEY, JSON.stringify(session));
    else sessionStore()?.removeItem(STORAGE_KEY);
  } catch {
    // Storage is full: the app keeps working, only a refresh would lose the latest changes.
  }
}
