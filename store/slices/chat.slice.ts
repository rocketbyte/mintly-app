import type { StateCreator } from 'zustand';
import type { StreamHandle } from '@/lib/api-client';
import { createTransaction, streamChat } from '@/services';
import { queryClient } from '@/lib/query-client';
import { balanceKeys, budgetKeys, dashboardKeys, txKeys } from '@/lib/query-keys';
import { parseExpenseFromText } from '@/lib/ai';
import { ChatAuthor, TransactionSource, type ChatMessage } from '@/types';
import type { ChatSlice, RootState } from '@/store/types';

const HISTORY_LIMIT = 12;

export const createChatSlice: StateCreator<RootState, [], [], ChatSlice> = (set, get) => {
  let activeStream: StreamHandle | null = null;

  const updateMessage = (id: string, updater: (msg: ChatMessage) => ChatMessage) => {
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? updater(m) : m)),
    }));
  };

  return {
    messages: [],
    isStreaming: false,
    streamingMessageId: null,

    addMessage: (message) =>
      set((state) => ({ messages: [...state.messages, message] })),

    sendMessage: async (raw) => {
      const text = raw.trim();
      if (!text) return;

      // If a previous stream is still in flight, cancel it before starting
      // a new one — keeps the UI deterministic when the user fires off
      // multiple messages quickly.
      activeStream?.abort();
      activeStream = null;

      // Snapshot history before appending the new turn so the server
      // doesn't see the user message twice.
      const history = get()
        .messages.slice(-HISTORY_LIMIT)
        .map((m) => ({
          role: m.from === ChatAuthor.User ? ('user' as const) : ('assistant' as const),
          content: m.text,
        }))
        .filter((m) => m.content.trim().length > 0);

      const now = Date.now();
      const userMessage: ChatMessage = {
        id: `u${now}`,
        from: ChatAuthor.User,
        text,
        timestamp: new Date(),
      };
      const assistantId = `a${now}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        from: ChatAuthor.Ai,
        text: '',
        timestamp: new Date(),
      };

      // Local heuristic — when the user typed an expense ("$18 Uber"),
      // attach the receipt to the assistant bubble and auto-log it once
      // the model finishes responding. Independent of the AI reply so it
      // works even when the model is offline.
      const intent = parseExpenseFromText(text);

      set((state) => ({
        messages: [...state.messages, userMessage, assistantPlaceholder],
        isStreaming: true,
        streamingMessageId: assistantId,
      }));

      try {
        activeStream = await streamChat(
          { message: text, history },
          {
            onDelta: (chunk) => {
              updateMessage(assistantId, (msg) => ({ ...msg, text: msg.text + chunk }));
            },
            onDone: () => {
              activeStream = null;
              set({ isStreaming: false, streamingMessageId: null });
              if (intent) {
                updateMessage(assistantId, (msg) => ({ ...msg, receipt: intent }));
                // Auto-log the detected expense, then invalidate the caches that
                // derive from transactions so the list, dashboard, and budget
                // reflect it without a manual refresh.
                void createTransaction({
                  transactionDate: new Date().toISOString(),
                  merchant: intent.merchant,
                  amount: intent.amount,
                  category: intent.category,
                  source: TransactionSource.Chat,
                  isIncome: intent.amount > 0,
                  isFixedExpense: false,
                  isRecurrent: false,
                })
                  .then(() => {
                    queryClient.invalidateQueries({ queryKey: txKeys.all });
                    queryClient.invalidateQueries({ queryKey: balanceKeys.all });
                    queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
                    queryClient.invalidateQueries({ queryKey: budgetKeys.current() });
                  })
                  .catch(() => {
                    // Best-effort auto-log; surfaced on next manual refresh if it failed.
                  });
              }
            },
            onError: (message) => {
              activeStream = null;
              updateMessage(assistantId, (msg) => ({
                ...msg,
                text: msg.text || `Sorry — ${message}`,
              }));
              set({ isStreaming: false, streamingMessageId: null });
            },
          },
        );
      } catch (err) {
        activeStream = null;
        updateMessage(assistantId, (msg) => ({
          ...msg,
          text: msg.text || `Sorry — ${(err as Error).message}`,
        }));
        set({ isStreaming: false, streamingMessageId: null });
      }
    },

    cancelStream: () => {
      activeStream?.abort();
      activeStream = null;
      set({ isStreaming: false, streamingMessageId: null });
    },
  };
};
