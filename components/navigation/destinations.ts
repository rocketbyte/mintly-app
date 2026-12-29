import type { Href } from 'expo-router';
import type { IconName } from '@/components/icons';
import type { TranslationKey } from '@/lib/i18n';

export interface Destination {
  href: Href;
  path: string;
  icon: IconName;
  label: TranslationKey;
  /** Its place in the bottom bar: the name of its route, and a shorter word where the bar needs one. */
  tab?: { route: string; label: TranslationKey };
}

/** Every place of the app, in order: the sidebar has all of them, the bar those with a tab, the menu the rest. */
export const DESTINATIONS: Destination[] = [
  { href: '/(tabs)', path: '/', icon: 'home', label: 'nav.dashboard', tab: { route: 'index', label: 'nav.home' } },
  { href: '/transactions', path: '/transactions', icon: 'activity', label: 'nav.transactions', tab: { route: 'transactions', label: 'nav.activity' } },
  { href: '/cards', path: '/cards', icon: 'card', label: 'nav.cards', tab: { route: 'cards', label: 'nav.cards' } },
  { href: '/budget', path: '/budget', icon: 'plan', label: 'nav.plan', tab: { route: 'budget', label: 'nav.plan' } },
  { href: '/chat', path: '/chat', icon: 'leaf', label: 'nav.assistant', tab: { route: 'chat', label: 'nav.assistant' } },
  { href: '/analysis', path: '/analysis', icon: 'chart', label: 'nav.analysis' },
  { href: '/alerts', path: '/alerts', icon: 'bell', label: 'nav.alerts' },
  { href: '/settings', path: '/settings', icon: 'settings', label: 'nav.settings' },
];
