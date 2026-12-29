import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { Language } from '@/lib/i18n';
import type { AlertPreferences, Me, Theme } from '@/types';

export async function getMe(options?: RequestOptions): Promise<Me> {
  const { user } = await apiClient.get<{ user: Me }>('/me', options);
  return user;
}

/** Updatable fields on the authenticated user. */
export interface UpdateMeInput {
  language?: Language;
  theme?: Theme;
  /** Partial patch; unspecified alert keys are left unchanged server-side. */
  alertPreferences?: Partial<AlertPreferences>;
}

/** Persist preference changes (`language`, `theme`, `alertPreferences`) and return fresh `/me`. */
export async function updateMe(input: UpdateMeInput): Promise<Me> {
  const { user } = await apiClient.patch<{ user: Me }>('/me', input);
  return user;
}
