import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { Wallet, WalletMember } from '@/types';

/** Wallets the caller can act in — own first, then shared (member role). */
export async function getWallets(options?: RequestOptions): Promise<Wallet[]> {
  const { wallets } = await apiClient.get<{ wallets: Wallet[] }>('/me/wallets', options);
  return wallets;
}

/** Members of the caller's own wallet (owner row included). */
export async function getWalletMembers(options?: RequestOptions): Promise<WalletMember[]> {
  const { members } = await apiClient.get<{ members: WalletMember[] }>('/tenants/me/members', options);
  return members;
}

/**
 * Invites an existing user (by email) into the caller's wallet. Auto-accepted
 * for now; the backend answers 404 when no account exists for that email.
 */
export async function addWalletMember(email: string): Promise<WalletMember> {
  const { member } = await apiClient.post<{ member: WalletMember }>('/tenants/me/members', { email });
  return member;
}

export async function removeWalletMember(userId: string): Promise<void> {
  await apiClient.del(`/tenants/me/members/${userId}`);
}
