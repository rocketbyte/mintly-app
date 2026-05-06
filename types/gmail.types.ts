export interface GmailAccountStatus {
  userId: string;
  email: string;
  isActive: boolean;
  workflowId: string;
  workflowStatus: string;
  watchExpiration?: string;
  lastSyncAt?: string;
  totalEmailsSynced: number;
  lastError?: string;
  errorCount: number;
}

export interface ConnectEmailResponse {
  authUrl: string;
  provider: string;
  email: string;
}
