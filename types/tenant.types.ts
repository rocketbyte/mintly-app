/** Settings of the acting wallet (`/tenants/me`). */
export interface Tenant {
  id: string;
  /** Main currency; the only one its figures add up. */
  currency: string;
  /** IANA name. Its days and months start in it. Missing from an older server. */
  timezone?: string;
  /** True until the owner has one saved; the server's default applies meanwhile. */
  timezoneIsDefault?: boolean;
  showBudgetToMembers?: boolean;
}

export type TenantUpdate = Partial<Pick<Tenant, 'currency' | 'timezone' | 'showBudgetToMembers'>>;
