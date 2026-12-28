import { apiClient, type StreamHandle } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import type { TransactionDraft } from '@/types';

type ChatStreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'proposal'; transaction: TransactionDraft }
  | { type: 'done'; reason: string }
  | { type: 'error'; error?: string; message: string }
  /** What the assistant looked up. The answer already says it. */
  | { type: 'tool_call' | 'tool_result' };

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface StreamChatRequest {
  message: string;
  history: ChatTurn[];
}

export interface ChatStreamHandlers {
  onDelta: (text: string) => void;
  onProposal: (transaction: TransactionDraft) => void;
  onDone: () => void;
  /** The answer is not complete; what arrived before stays. */
  onError: (error: ApiError) => void;
}

/** Asks the assistant. The handle cancels the answer, after which no handler is called. */
export function streamChat(request: StreamChatRequest, handlers: ChatStreamHandlers): StreamHandle {
  let isFinished = false;
  const finish = (tell: () => void) => {
    if (isFinished) return;
    isFinished = true;
    stream.abort();
    tell();
  };

  const stream = apiClient.streamPost('/chat', request, {
    onEvent: (raw) => {
      const event = raw as ChatStreamEvent;
      if (isFinished) return;
      if (event.type === 'delta') handlers.onDelta(event.text);
      else if (event.type === 'proposal') handlers.onProposal(event.transaction);
      else if (event.type === 'done') finish(handlers.onDone);
      else if (event.type === 'error') {
        finish(() => handlers.onError(new ApiError(event.error ?? 'CHAT_FAILED', 500, { message: event.message })));
      }
    },
    // The server always says `done`, so a stream that just ends was cut off.
    onComplete: () => finish(() => handlers.onError(new ApiError('network'))),
    onError: (error) => finish(() => handlers.onError(error)),
  });
  return stream;
}
