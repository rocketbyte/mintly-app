const FRIENDLY_MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'That email address looks invalid.',
  'auth/missing-password': 'Please enter a password.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.',
  'auth/network-request-failed': 'Network error. Check your connection.',
  // Native Google sign-in (@react-native-google-signin) status codes.
  DEVELOPER_ERROR: "Google sign-in isn't configured correctly for this build.",
  PLAY_SERVICES_NOT_AVAILABLE: 'Google Play Services is required for Google sign-in.',
};

const SILENT_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  // Native Google picker dismissal (in case it reaches here un-normalized).
  'SIGN_IN_CANCELLED',
]);

export function isUserCancelledAuthError(error: unknown): boolean {
  const code = (error as { code?: string } | null | undefined)?.code;
  return code != null && SILENT_CODES.has(code);
}

export function friendlyAuthError(error: unknown): string {
  const code = (error as { code?: string } | null | undefined)?.code ?? '';
  if (FRIENDLY_MESSAGES[code]) return FRIENDLY_MESSAGES[code];
  const message = (error as { message?: string } | null | undefined)?.message;
  return message ?? 'Something went wrong. Please try again.';
}
