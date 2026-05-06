import { apiClient } from '@/lib/api-client';
import type { ConnectEmailResponse, GmailAccountStatus } from '@/types';

/**
 * Fetches Gmail sync status for the authenticated user. Returns null when
 * no Gmail account is linked yet (the API responds 404 in that case).
 */
export async function getMyGmailStatus(): Promise<GmailAccountStatus | null> {
  try {
    return await apiClient.get<GmailAccountStatus>('/gmail/status/me');
  } catch (error) {
    if ((error as { status?: number }).status === 404) return null;
    throw error;
  }
}

/**
 * Asks the API for the OAuth authorization URL. The user's id and email
 * are embedded in the OAuth `state` so the provider's callback can
 * auto-link the account back to this user.
 */
export async function startEmailConnect(
  email: string,
  provider: 'gmail' | 'outlook' = 'gmail',
): Promise<ConnectEmailResponse> {
  return apiClient.post<ConnectEmailResponse>('/auth/connect', { email, provider });
}
