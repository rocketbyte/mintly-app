import { apiClient } from '@/lib/api-client';
import type { Language } from '@/lib/i18n';
import type { Me } from '@/types';

export async function getMe(): Promise<Me> {
  const { user } = await apiClient.get<{ user: Me }>('/me');
  return user;
}

/** Updatable fields on the authenticated user. */
export interface UpdateMeInput {
  language?: Language;
}

/** Persist preference changes (currently just `language`) and return fresh `/me`. */
export async function updateMe(input: UpdateMeInput): Promise<Me> {
  const { user } = await apiClient.patch<{ user: Me }>('/me', input);
  return user;
}
