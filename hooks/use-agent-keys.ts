import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSessionReady } from '@/hooks/use-me';
import { agentKeyKeys } from '@/lib/query-keys';
import { createAgentKey, getAgentKeys, removeAgentKey } from '@/services/agent-keys.service';
import type { AgentKey } from '@/types';

/** The keys that the user gave to agents for this wallet. */
export function useAgentKeys() {
  const ready = useSessionReady();
  return useQuery({
    queryKey: agentKeyKeys.list(),
    queryFn: ({ signal }) => getAgentKeys({ signal }),
    enabled: ready,
  });
}

/** Its answer has the key, so nothing of it stays in memory once `reset` is called or the page is left. */
export function useCreateAgentKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAgentKey,
    gcTime: 0,
    onSuccess: ({ agentKey }) => {
      queryClient.setQueryData<AgentKey[]>(agentKeyKeys.list(), (keys = []) => [...keys, agentKey]);
    },
    // Without an answer the key can exist all the same, and then it can be removed from the list.
    onError: () => queryClient.invalidateQueries({ queryKey: agentKeyKeys.list() }),
  });
}

export function useRemoveAgentKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: AgentKey) => removeAgentKey(id),
    onSuccess: (_, { id }) => {
      queryClient.setQueryData<AgentKey[]>(agentKeyKeys.list(), (keys) => keys?.filter((key) => key.id !== id));
    },
  });
}
