import type { Href } from 'expo-router';
import type { IconName } from '@/components/icons';
import type { TranslationKey } from '@/lib/i18n';

export interface Destination {
  href: Href;
  icon: IconName;
  label: TranslationKey;
  /** The addresses it covers, its own first. */
  paths: string[];
}

/** The five places of the app, in order. They have the same name and icon in the bottom bar and in the sidebar. */
export const PLACES: Destination[] = [
  { href: '/(tabs)', paths: ['/'], icon: 'home', label: 'nav.home' },
  { href: '/transactions', paths: ['/transactions'], icon: 'activity', label: 'nav.activity' },
  { href: '/analysis', paths: ['/analysis', '/budget'], icon: 'spending', label: 'nav.spending' },
  { href: '/cards', paths: ['/cards'], icon: 'card', label: 'nav.cards' },
  { href: '/chat', paths: ['/chat'], icon: 'assistant', label: 'nav.assistant' },
];

/** At the end of the sidebar, and on phones behind the bell and the profile picture of Home. */
export const OTHER_PLACES: Destination[] = [
  { href: '/alerts', paths: ['/alerts'], icon: 'bell', label: 'nav.alerts' },
  { href: '/settings', paths: ['/settings'], icon: 'settings', label: 'nav.settings' },
];

/** Whether an address is in a place, or is a page of something in it. */
export const isIn = ({ paths }: Destination, pathname: string): boolean =>
  paths.some((path) => pathname === path || (path !== '/' && pathname.startsWith(`${path}/`)));
