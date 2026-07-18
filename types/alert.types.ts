export const AlertKind = {
  Over: 'over',
  Large: 'large',
  Low: 'low',
  Tip: 'tip',
} as const;

export type AlertKind = (typeof AlertKind)[keyof typeof AlertKind];

export interface Alert {
  id: string;
  userId: string;
  kind: AlertKind;
  title: string;
  body: string;
  read: boolean;
  /** ISO timestamp set when the alert was first marked read; absent if unread. */
  readAt?: string;
  createdAt: string;
}
