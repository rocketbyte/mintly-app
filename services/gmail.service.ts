import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { ConnectEmailResponse, GmailAccountStatus } from '@/types';

/**
 * Fetches Gmail sync status for the authenticated user. Returns null when
 * no Gmail account is linked yet: the API answers `{ linked: false }`, and older versions 404.
 */
export async function getMyGmailStatus(options?: RequestOptions): Promise<GmailAccountStatus | null> {
  try {
    const status = await apiClient.get<GmailAccountStatus | { linked: false }>('/gmail/status/me', options);
    return 'isActive' in status ? status : null;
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

/**
 * Disconnects the signed-in user's own Gmail account, stopping the backend
 * sync workflow that reads their email. The server derives the user from the
 * bearer token (the path is fixed at `/me`), so no id is sent or trusted.
 */
export async function unlinkMyGmail(): Promise<void> {
  await apiClient.del<{ status: string; message: string }>('/gmail/unlink/me');
}
