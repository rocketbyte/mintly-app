import { apiClient, type StreamHandle } from '@/lib/api-client';

export type ChatStreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call'; id: string; name: string; input: unknown }
  | { type: 'tool_result'; id: string; output: unknown; isError?: boolean }
  | { type: 'done'; reason: string }
  | { type: 'error'; message: string };

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface StreamChatRequest {
  message: string;
  history?: ChatTurn[];
}

export interface ChatStreamHandlers {
  onDelta: (text: string) => void;
  onToolCall?: (call: { name: string; input: unknown }) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/**
 * Opens a streaming chat connection to `POST /api/chat`. Returns a
 * handle the caller uses to cancel the request (e.g. when the user
 * navigates away or sends another message).
 */
export async function streamChat(
  request: StreamChatRequest,
  handlers: ChatStreamHandlers,
): Promise<StreamHandle> {
  let finished = false;
  const finish = (fn: () => void) => {
    if (finished) return;
    finished = true;
    fn();
  };

  return apiClient.streamPost('/chat', request, {
    onEvent: (raw) => {
      const event = raw as ChatStreamEvent;
      switch (event.type) {
        case 'delta':
          handlers.onDelta(event.text);
          break;
        case 'tool_call':
          handlers.onToolCall?.({ name: event.name, input: event.input });
          break;
        case 'done':
          finish(handlers.onDone);
          break;
        case 'error':
          finish(() => handlers.onError(event.message));
          break;
        // tool_result events are informational; surface only when the UI cares.
      }
    },
    onComplete: () => finish(handlers.onDone),
    onError: (message) => finish(() => handlers.onError(message)),
  });
}
