import type { TransactionDraft } from './transaction.types';

export const ChatAuthor = {
  User: 'user',
  Ai: 'ai',
} as const;

export type ChatAuthor = (typeof ChatAuthor)[keyof typeof ChatAuthor];

/** A transaction the assistant prepared. Only the user's tap saves it. */
export interface Proposal {
  id: string;
  transaction: TransactionDraft;
  /** `unsure`: the request to save had no clear answer, so it may have been saved. */
  status: 'open' | 'saving' | 'saved' | 'dismissed' | 'refused' | 'unsure';
}

/** Why an answer is not complete. */
export interface ChatFailure {
  code: string;
  status: number;
  /** When the daily limit ends, as an ISO instant. */
  resetsAt?: string;
}

export interface ChatMessage {
  id: string;
  from: ChatAuthor;
  text: string;
  timestamp: Date;
  proposals?: Proposal[];
  failure?: ChatFailure;
}
