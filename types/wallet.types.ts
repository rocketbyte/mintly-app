/** One wallet the user can act in — their own or one shared with them. */
export interface Wallet {
  /** Tenant id — sent as the X-Wallet-Id header when acting in this wallet. */
  id: string;
  name?: string;
  ownerName?: string;
  role: 'owner' | 'member';
  /** True when the wallet hides budget values from members. */
  budgetHidden: boolean;
}

/** A person with access to the user's own wallet (Members & sharing list). */
export interface WalletMember {
  id: string;
  email: string;
  displayName?: string;
  role: 'owner' | 'member';
  joinedAt?: string;
}
