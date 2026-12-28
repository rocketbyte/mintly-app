import type { Language } from '@/lib/i18n';

export interface MeIdentity {
  provider: string;
  subject: string;
  linkedAt?: string;
}

/**
 * The canonical authenticated user as returned by `GET /api/me`. Distinct
 * from `Tenant` (the wallet's settings) — `Me` is the IDP-linked
 * identity.
 */
export type UserRole = 'admin' | 'guest';

/** Saved UI color theme. Absent means light (the dark switch defaults off). */
export type Theme = 'light' | 'dark';

/**
 * Which alerts the account wants. The server stores more switches, but only
 * this one changes what it does.
 */
export interface AlertPreferences {
  overBudget: boolean;
}

export interface Me {
  id: string;
  email: string;
  displayName?: string;
  emailVerified: boolean;
  provider: string;
  identities: MeIdentity[];
  lastLoginAt?: string;
  createdAt: string;
  tenantId?: string;
  role: UserRole;
  /**
   * Saved UI language preference ('en' | 'es'). Absent when the user has never
   * chosen one — the client then falls back to the device locale, then English.
   */
  language?: Language;
  /**
   * Saved UI color theme ('light' | 'dark'). Absent when the user has never
   * chosen one — the client then renders light (the dark switch defaults off).
   */
  theme?: Theme;
  /**
   * Resolved by the server: a switch never touched reports `true`.
   */
  alertPreferences?: AlertPreferences;
}
