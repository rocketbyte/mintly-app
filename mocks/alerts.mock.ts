import { AlertKind, type Alert } from '@/types';

const now = () => new Date().toISOString();

export const MOCK_ALERTS: Alert[] = [
  { id: 'a1', user_id: 'mock', kind: AlertKind.Over,  title: 'Health is 75% over budget',  body: 'Equinox + One Medical pushed you past $437 of your $250 limit.', read: false, created_at: now() },
  { id: 'a2', user_id: 'mock', kind: AlertKind.Large, title: 'Large charge: Equinox $215', body: 'Above your $150 single-charge threshold.',                       read: false, created_at: now() },
  { id: 'a3', user_id: 'mock', kind: AlertKind.Low,   title: 'Balance trending low',       body: "At current pace you'll dip below $400 by April 28.",            read: true,  created_at: now() },
  { id: 'a4', user_id: 'mock', kind: AlertKind.Tip,   title: 'Recurring subscriptions',    body: 'Netflix, Spotify & Claude Pro total $47.98/mo. Review?',         read: true,  created_at: now() },
];
