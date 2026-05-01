export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  currency: string;
  budget_limit: number;
  notifications_enabled: boolean;
  email_sync_enabled: boolean;
}

export type UserProfileDraft = Omit<UserProfile, 'id'>;
