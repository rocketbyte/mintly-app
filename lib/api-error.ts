import type { TranslationKey } from '@/lib/i18n';

type Translate = (key: TranslationKey, options?: Record<string, string | number>) => string;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

export interface FieldProblem {
  field: string;
  message: string;
}

/** A request that did not work: no answer in time, no connection, or a refusal by the server. */
export class ApiError extends Error {
  /** The server's code, such as `READ_ONLY_MEMBER`; `network` or `timeout` without an answer. */
  readonly code: string;
  /** 0 without an answer. */
  readonly status: number;
  /** Which fields the server refused, and why. */
  readonly fields: FieldProblem[];
  /** When a daily limit ends, as an ISO instant. */
  readonly resetsAt?: string;

  constructor(code: string, status = 0, body: Record<string, unknown> = {}) {
    super(typeof body.message === 'string' ? body.message : code);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.fields = Array.isArray(body.details)
      ? body.details.filter(isRecord).map(({ field, message }) => ({ field: String(field), message: String(message) }))
      : [];
    if (typeof body.resetsAt === 'string') this.resetsAt = body.resetsAt;
  }

  static fromResponse(status: number, body: unknown): ApiError {
    const record = isRecord(body) ? body : {};
    return new ApiError(typeof record.error === 'string' ? record.error : `HTTP_${status}`, status, record);
  }
}

export const isWalletGone = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404 && error.code === 'WALLET_NOT_FOUND';

/** The server does not have this yet. Only for an address that is not of one thing, which could have been deleted. */
export const isNotOffered = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404 && !isWalletGone(error);

/** Whether asking again can help: not when the server understood and refused. */
export const isTemporary = (error: unknown): boolean =>
  !(error instanceof ApiError) || error.status === 0 || error.status >= 500;

/** What to tell the user, in their language. */
export function errorMessage(error: unknown, t: Translate): string {
  if (!(error instanceof ApiError)) return t('errors.unexpected');
  if (error.code === 'network') return t('errors.network');
  if (error.code === 'timeout') return t('errors.timeout');
  if (error.status === 401) return t('errors.session');
  if (error.status === 403) return t('errors.forbidden');
  if (error.status === 404) return t('errors.notFound');
  if (error.status === 429) return t('errors.tooMany');
  if (error.status === 400) return t('errors.invalid');
  return t('errors.server');
}
