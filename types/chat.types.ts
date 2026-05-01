import type { Transaction } from './transaction.types';

export const ChatAuthor = {
  User: 'user',
  Ai: 'ai',
} as const;

export type ChatAuthor = (typeof ChatAuthor)[keyof typeof ChatAuthor];

export interface ChatMessage {
  id: string;
  from: ChatAuthor;
  text: string;
  timestamp: Date;
  receipt?: Partial<Transaction>;
}
