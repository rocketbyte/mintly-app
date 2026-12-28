import type { TranslationKey } from '@/lib/i18n';

const MESSAGES: Record<string, TranslationKey> = {
  'auth/invalid-email': 'auth.errors.email',
  'auth/missing-password': 'auth.errors.required',
  'auth/weak-password': 'auth.errors.weakPassword',
  'auth/email-already-in-use': 'auth.errors.emailInUse',
  'auth/invalid-credential': 'auth.errors.credentials',
  'auth/wrong-password': 'auth.errors.credentials',
  'auth/user-not-found': 'auth.errors.credentials',
  'auth/too-many-requests': 'auth.errors.tooMany',
  'auth/network-request-failed': 'errors.network',
  'auth/popup-blocked': 'auth.errors.popupBlocked',
  // Native Google sign-in (@react-native-google-signin) status codes.
  DEVELOPER_ERROR: 'auth.errors.googleSetup',
  PLAY_SERVICES_NOT_AVAILABLE: 'auth.errors.playServices',
};

const SILENT_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  // Native Google picker dismissal (in case it reaches here un-normalized).
  'SIGN_IN_CANCELLED',
]);

const codeOf = (error: unknown): string => (error as { code?: string } | null | undefined)?.code ?? '';

export const isUserCancelledAuthError = (error: unknown): boolean => SILENT_CODES.has(codeOf(error));

export const authErrorKey = (error: unknown): TranslationKey => MESSAGES[codeOf(error)] ?? 'errors.unexpected';
