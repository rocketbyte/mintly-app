export const AlertKind = {
  Over: 'over',
  Large: 'large',
  Low: 'low',
  Tip: 'tip',
} as const;

export type AlertKind = (typeof AlertKind)[keyof typeof AlertKind];

export interface Alert {
  id: string;
  user_id: string;
  kind: AlertKind;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}
