export const AuthStatus = {
  Unknown: 'unknown',
  Unauthenticated: 'unauthenticated',
  Authenticated: 'authenticated',
} as const;

export type AuthStatus = (typeof AuthStatus)[keyof typeof AuthStatus];

export const AuthProvider = {
  Google: 'google',
  Apple: 'apple',
  Microsoft: 'microsoft',
} as const;

export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];
