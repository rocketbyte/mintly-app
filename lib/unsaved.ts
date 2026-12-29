import { Platform } from 'react-native';
import { confirmDestructive } from '@/lib/confirm';
import type { TranslationKey } from '@/lib/i18n';

/** Changes on a page that would be lost if the app closed, or another person or wallet took its place. */
let isUnsaved = false;

const warn = (event: BeforeUnloadEvent) => event.preventDefault();

export function setUnsaved(value: boolean): void {
  if (value === isUnsaved) return;
  isUnsaved = value;
  if (Platform.OS !== 'web') return;
  if (value) window.addEventListener('beforeunload', warn);
  else window.removeEventListener('beforeunload', warn);
}

/** Goes on at once when nothing would be lost; otherwise asks first. */
export function leaveUnsaved(t: (key: TranslationKey) => string, go: () => void): void {
  if (isUnsaved) confirmDestructive(t('plan.loseChanges'), t('plan.discard'), t('common.cancel'), go);
  else go();
}

/** Signing out always asks, and says so when changes would go with it. */
export function askToSignOut(t: (key: TranslationKey) => string, signOut: () => Promise<void>): void {
  const go = () => void signOut();
  if (isUnsaved) leaveUnsaved(t, go);
  else confirmDestructive(t('settings.signOutConfirm'), t('nav.signOut'), t('common.cancel'), go);
}
