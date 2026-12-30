/** Lets an AI agent read the wallet. Mirrors `/agent-keys`, which mywallet owns. The key itself is only in the answer that creates it. */
export interface AgentKey {
  id: string;
  name: string;
  lastFour: string;
  createdAt: string;
  /** Null until an agent uses it. */
  lastUsedAt: string | null;
  expiresAt: string;
}

export const AGENT_KEY_DAYS = [30, 90, 365] as const;
export type AgentKeyDays = (typeof AGENT_KEY_DAYS)[number];

export interface AgentKeyDraft {
  name: string;
  expiresInDays: AgentKeyDays;
}
