export const AuthStatus = {
  Unknown: 'unknown',
  Unauthenticated: 'unauthenticated',
  Authenticated: 'authenticated',
} as const;

export type AuthStatus = (typeof AuthStatus)[keyof typeof AuthStatus];
