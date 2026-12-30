import { ApiError, isWalletGone } from '@/lib/api-error';

/** Where the server answers. */
export const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000') + '/api';
const TIMEOUT_MS = 20_000;
/** The server writes to the stream every few seconds, even while it thinks. */
const STREAM_SILENCE_MS = 40_000;

type TokenProvider = (forceRefresh?: boolean) => Promise<string | null>;
type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  /** Aborting it cancels the request; React Query passes one to every query. */
  signal?: AbortSignal;
}

export interface SseHandlers {
  onEvent: (event: unknown) => void;
  onError: (error: ApiError) => void;
  /** The server closed the stream. */
  onComplete: () => void;
}

export interface StreamHandle {
  abort: () => void;
}

/** The body of a response; an empty or unreadable one is `{}`. */
function parseBody(text: string): unknown {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

class ApiClient {
  private tokenProvider: TokenProvider | null = null;
  private walletId: string | null = null;
  private walletNotFoundHandler: (() => void) | null = null;

  setTokenProvider(provider: TokenProvider | null) {
    this.tokenProvider = provider;
  }

  /**
   * Acting wallet for all subsequent requests. When set, every call carries
   * `X-Wallet-Id` so the backend scopes data to that wallet (read-only for
   * members). `null` means the user's own wallet (no header).
   */
  setWalletId(walletId: string | null) {
    this.walletId = walletId;
  }

  /**
   * Called when the backend reports the acting wallet no longer exists for
   * this user (membership revoked mid-session). The wallet slice registers a
   * fallback that switches back to the own wallet.
   */
  setWalletNotFoundHandler(handler: (() => void) | null) {
    this.walletNotFoundHandler = handler;
  }

  private async headers(forceRefresh: boolean): Promise<Record<string, string>> {
    const token = await this.tokenProvider?.(forceRefresh);
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(this.walletId && { 'X-Wallet-Id': this.walletId }),
    };
  }

  private failure(status: number, body: unknown): ApiError {
    const error = ApiError.fromResponse(status, body);
    if (isWalletGone(error)) this.walletNotFoundHandler?.();
    return error;
  }

  private async request<T>(method: Method, path: string, body?: unknown, { signal }: RequestOptions = {}): Promise<T> {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    if (signal?.aborted) cancel();
    signal?.addEventListener('abort', cancel);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      cancel();
    }, TIMEOUT_MS);

    const send = async (forceRefresh: boolean) =>
      fetch(`${BASE_URL}${path}`, {
        method,
        headers: await this.headers(forceRefresh),
        signal: controller.signal,
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });

    try {
      let response = await send(false);
      // The cached token can belong to the previous account right after a switch;
      // a new one recovers without a reload. The server did nothing with a 401,
      // so every method can be sent again.
      if (response.status === 401 && this.tokenProvider) response = await send(true);
      const reply = response.status === 204 ? null : parseBody(await response.text());
      if (!response.ok) throw this.failure(response.status, reply);
      return reply as T;
    } catch (error) {
      if (error instanceof ApiError || signal?.aborted) throw error;
      throw new ApiError(timedOut ? 'timeout' : 'network');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }
  }

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  /** `null` when the server has nothing yet (204), such as the first nightly analysis. */
  getNullable<T>(path: string, options?: RequestOptions): Promise<T | null> {
    return this.request<T | null>('GET', path, undefined, options);
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('POST', path, body);
  }

  patch<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('PATCH', path, body);
  }

  del<T>(path: string): Promise<T> {
    return this.request<T>('DELETE', path);
  }

  /**
   * POSTs `body` and reads the reply as Server-Sent Events. Uses XHR because
   * React Native's `fetch` does not give a response in parts.
   */
  streamPost(path: string, body: unknown, handlers: SseHandlers): StreamHandle {
    let xhr: XMLHttpRequest | null = null;
    let isOver = false;
    let silence: ReturnType<typeof setTimeout>;

    const end = (tell?: () => void) => {
      if (isOver) return;
      isOver = true;
      clearTimeout(silence);
      xhr?.abort();
      tell?.();
    };
    const fail = (error: ApiError) => end(() => handlers.onError(error));
    const waitAgain = () => {
      clearTimeout(silence);
      silence = setTimeout(() => fail(new ApiError('timeout')), STREAM_SILENCE_MS);
    };

    const open = async (isRetry: boolean) => {
      const headers = await this.headers(isRetry);
      if (isOver) return;
      const request = (xhr = new XMLHttpRequest());
      request.open('POST', `${BASE_URL}${path}`);
      for (const [name, value] of Object.entries({ ...headers, Accept: 'text/event-stream' })) {
        request.setRequestHeader(name, value);
      }

      let read = 0;
      const readFrames = () => {
        let at: number;
        while (!isOver && (at = request.responseText.indexOf('\n\n', read)) >= 0) {
          const frame = request.responseText.slice(read, at);
          read = at + 2;
          const data = frame.split('\n').find((line) => line.startsWith('data:'))?.slice(5).trim();
          if (data) handlers.onEvent(parseBody(data));
        }
      };

      request.onreadystatechange = () => {
        if (isOver || request.readyState < 3) return;
        waitAgain();
        if (request.status === 200) readFrames();
        if (request.readyState !== 4 || isOver) return;
        if (request.status === 0) fail(new ApiError('network'));
        else if (request.status === 401 && !isRetry && this.tokenProvider) void start(true);
        else if (request.status >= 400) fail(this.failure(request.status, parseBody(request.responseText)));
        else end(handlers.onComplete);
      };
      request.send(JSON.stringify(body));
    };
    const start = (isRetry: boolean) => open(isRetry).catch(() => fail(new ApiError('network')));

    waitAgain();
    void start(false);
    return { abort: () => end() };
  }
}

export const apiClient = new ApiClient();
