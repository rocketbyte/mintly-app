import type { StateCreator } from 'zustand';
import type { StreamHandle } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { createTransaction, streamChat } from '@/services';
import { queryClient } from '@/lib/query-client';
import { invalidateTransactionDependents } from '@/lib/invalidate-transactions';
import { ChatAuthor, type ChatMessage, type Proposal } from '@/types';
import type { ChatSlice, RootState } from '@/store/types';

const HISTORY_LIMIT = 12;

let lastId = 0;
const newId = (prefix: string) => `${prefix}${Date.now()}-${++lastId}`;

export const createChatSlice: StateCreator<RootState, [], [], ChatSlice> = (set, get) => {
  let activeStream: StreamHandle | null = null;

  const updateMessage = (id: string, change: (message: ChatMessage) => Partial<ChatMessage>) =>
    set((state) => ({ messages: state.messages.map((m) => (m.id === id ? { ...m, ...change(m) } : m)) }));

  const setProposal = (messageId: string, proposalId: string, change: Partial<Proposal>) =>
    updateMessage(messageId, ({ proposals }) => ({
      proposals: proposals?.map((p) => (p.id === proposalId ? { ...p, ...change } : p)),
    }));

  const findProposal = (messageId: string, proposalId: string) =>
    get().messages.find((m) => m.id === messageId)?.proposals?.find((p) => p.id === proposalId);

  const stopStreaming = () => {
    activeStream = null;
    set({ streamingMessageId: null });
  };

  return {
    messages: [],
    streamingMessageId: null,

    chatDraft: '',
    setChatDraft: (chatDraft) => set({ chatDraft }),

    sendMessage: (raw) => {
      const text = raw.trim();
      if (!text) return;
      get().cancelStream();

      const history = get()
        .messages.filter((m) => m.text.trim())
        .slice(-HISTORY_LIMIT)
        .map((m) => ({ role: m.from === ChatAuthor.User ? ('user' as const) : ('assistant' as const), content: m.text }));

      const question: ChatMessage = { id: newId('u'), from: ChatAuthor.User, text, timestamp: new Date() };
      const answer: ChatMessage = { id: newId('a'), from: ChatAuthor.Ai, text: '', timestamp: new Date() };
      set((state) => ({ messages: [...state.messages, question, answer], streamingMessageId: answer.id }));

      activeStream = streamChat(
        { message: text, history },
        {
          onDelta: (chunk) => updateMessage(answer.id, (m) => ({ text: m.text + chunk })),
          onProposal: (transaction) =>
            updateMessage(answer.id, ({ proposals = [] }) => ({
              proposals: [...proposals, { id: newId('p'), transaction, status: 'open' }],
            })),
          onDone: stopStreaming,
          onError: ({ code, status, resetsAt }) => {
            updateMessage(answer.id, () => ({ failure: { code, status, ...(resetsAt && { resetsAt }) } }));
            stopStreaming();
          },
        },
      );
    },

    retryMessage: (answerId) => {
      const { messages } = get();
      const at = messages.findIndex((m) => m.id === answerId);
      const question = messages[at - 1];
      if (question?.from !== ChatAuthor.User) return;
      set({ messages: messages.filter((m) => m !== question && m.id !== answerId) });
      get().sendMessage(question.text);
    },

    saveProposal: async (messageId, proposalId) => {
      const proposal = findProposal(messageId, proposalId);
      // Checked and changed in one step, so a second tap finds it already saving.
      if (!proposal || proposal.status === 'saving' || proposal.status === 'saved') return;
      setProposal(messageId, proposalId, { status: 'saving' });
      try {
        await createTransaction(proposal.transaction);
        setProposal(messageId, proposalId, { status: 'saved' });
      } catch (error) {
        const wasRefused = error instanceof ApiError && error.status >= 400 && error.status < 500;
        setProposal(messageId, proposalId, { status: wasRefused ? 'refused' : 'unsure' });
      }
      invalidateTransactionDependents(queryClient);
    },

    markProposal: (messageId, proposalId, status) => setProposal(messageId, proposalId, { status }),

    cancelStream: () => {
      activeStream?.abort();
      const { streamingMessageId } = get();
      if (streamingMessageId) updateMessage(streamingMessageId, () => ({ failure: { code: 'stopped', status: 0 } }));
      stopStreaming();
    },

    clearChat: () => {
      activeStream?.abort();
      stopStreaming();
      set({ messages: [], chatDraft: '' });
    },
  };
};
