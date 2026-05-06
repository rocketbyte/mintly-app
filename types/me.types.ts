export interface MeIdentity {
  provider: string;
  subject: string;
  linked_at?: string;
}

/**
 * The canonical authenticated user as returned by `GET /api/me`. Distinct
 * from `UserProfile` (the tenant settings record) — `Me` is the IDP-linked
 * identity, `UserProfile` is the per-tenant configuration.
 */
export interface Me {
  id: string;
  email: string;
  display_name?: string;
  email_verified: boolean;
  provider: string;
  identities: MeIdentity[];
  last_login_at?: string;
  created_at: string;
}
