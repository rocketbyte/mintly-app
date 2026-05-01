import { ChatAuthor, type ChatMessage } from '@/types';

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'c0',
    from: ChatAuthor.Ai,
    text: "Good morning! You've spent $3,191 of your $180,000 April budget with 12 days remaining.\n\nHealth is over by $187 — mostly a one-time Equinox renewal. Want me to flag it as non-recurring so next month's report adjusts?",
    timestamp: new Date(),
  },
];
