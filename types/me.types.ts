import type { Language } from '@/lib/i18n';

export interface MeIdentity {
  provider: string;
  subject: string;
  linkedAt?: string;
}

/**
 * The canonical authenticated user as returned by `GET /api/me`. Distinct
 * from `UserProfile` (the tenant settings record) — `Me` is the IDP-linked
 * identity, `UserProfile` is the per-tenant configuration.
 */
export type UserRole = 'admin' | 'guest';

/** Saved UI color theme. Absent means light (the dark switch defaults off). */
export type Theme = 'light' | 'dark';

/**
 * Per-account alert on/off flags, as returned fully-resolved by `GET /me`
 * (every key present; an unset stored preference reports `true`). Preferences
 * are personal to the account — in a shared wallet they govern only the owner's
 * alerts, not the members'.
 */
export interface AlertPreferences {
  overBudget: boolean;
  largeTransaction: boolean;
  lowBalance: boolean;
  weeklySummary: boolean;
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
   * Per-account alert on/off flags, fully resolved (every key present). Present
   * on every `GET /me`; older backends that predate the field may omit it, so
   * clients treat a missing object as all-on.
   */
  alertPreferences?: AlertPreferences;
}
