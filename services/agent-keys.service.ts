import { apiClient, BASE_URL, type RequestOptions } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import type { AgentKey, AgentKeyDraft } from '@/types';

/** What an agent connects to. */
export const AGENT_ADDRESS = `${BASE_URL}/mcp`;

export async function getAgentKeys(options?: RequestOptions): Promise<AgentKey[]> {
  const { agentKeys } = await apiClient.get<{ agentKeys: AgentKey[] }>('/agent-keys', options);
  return agentKeys;
}

/** The only answer that has the key itself. */
export const createAgentKey = (draft: AgentKeyDraft): Promise<{ agentKey: AgentKey; key: string }> =>
  apiClient.post<{ agentKey: AgentKey; key: string }>('/agent-keys', draft);

/** One that is not there any more is removed too. */
export async function removeAgentKey(id: string): Promise<void> {
  try {
    await apiClient.del(`/agent-keys/${id}`);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
}
