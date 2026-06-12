const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000') + '/api';

type TokenProvider = (forceRefresh?: boolean) => Promise<string | null>;

export interface SseHandlers {
  onEvent: (event: unknown) => void;
  onError: (message: string) => void;
  onComplete: () => void;
}

export interface StreamHandle {
  abort: () => void;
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

  getWalletId(): string | null {
    return this.walletId;
  }

  /**
   * Called when the backend reports the acting wallet no longer exists for
   * this user (membership revoked mid-session). The wallet hook registers a
   * fallback that switches back to the own wallet.
   */
  setWalletNotFoundHandler(handler: (() => void) | null) {
    this.walletNotFoundHandler = handler;
  }

  hasAuth(): boolean {
    return this.tokenProvider !== null;
  }

  private async fetchOnce(path: string, options: RequestInit | undefined, forceRefresh: boolean): Promise<Response> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.tokenProvider) {
      const token = await this.tokenProvider(forceRefresh);
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    if (this.walletId) headers['X-Wallet-Id'] = this.walletId;
    return fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { ...headers, ...(options?.headers as Record<string, string> | undefined) },
    });
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    let response = await this.fetchOnce(path, options, false);

    // Retry once with a force-refreshed token. Firebase's cached ID token can
    // belong to a prior session right after switching Google accounts; the
    // backend rejects it with 401 even though the SDK has the real user
    // signed in. Re-minting on demand recovers without a full reload.
    if (response.status === 401 && this.tokenProvider) {
      response = await this.fetchOnce(path, options, true);
    }

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      if (response.status === 404 && body.error === 'WALLET_NOT_FOUND' && this.walletNotFoundHandler) {
        this.walletNotFoundHandler();
      }
      const err = new Error(body.error ?? body.message ?? `HTTP ${response.status}`) as Error & { status?: number };
      err.status = response.status;
      throw err;
    }

    return response.json() as Promise<T>;
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>(path);
  }

  /**
   * GET that resolves with `null` when the server responds 204 No Content.
   * Used for "may not exist yet" reads where 404 would be wrong (e.g. the
   * tenant's nightly analysis before the first run has happened).
   */
  async getNullable<T>(path: string): Promise<T | null> {
    let response = await this.fetchOnce(path, undefined, false);
    if (response.status === 401 && this.tokenProvider) {
      response = await this.fetchOnce(path, undefined, true);
    }
    if (response.status === 204) return null;
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const err = new Error(body.error ?? body.message ?? `HTTP ${response.status}`) as Error & { status?: number };
      err.status = response.status;
      throw err;
    }
    return response.json() as Promise<T>;
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: 'POST', body: JSON.stringify(body) });
  }

  patch<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
  }

  del<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' });
  }

  /**
   * POSTs `body` and consumes a Server-Sent Events response. Uses XHR so
   * incremental reads work reliably across React Native (where the
   * standard fetch streams are not always available) and the web.
   *
   * Each emitted SSE frame is expected to carry a JSON payload after
   * `data:`; that payload is forwarded to `onEvent`. Returns a handle
   * the caller can use to cancel the in-flight request.
   */
  async streamPost(path: string, body: unknown, handlers: SseHandlers): Promise<StreamHandle> {
    const token = this.tokenProvider ? await this.tokenProvider(true) : null;
    const xhr = new XMLHttpRequest();

    xhr.open('POST', `${BASE_URL}${path}`);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('Accept', 'text/event-stream');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    if (this.walletId) xhr.setRequestHeader('X-Wallet-Id', this.walletId);

    let readPos = 0;
    let buffer = '';
    let completed = false;
    const finish = (fn: () => void) => {
      if (completed) return;
      completed = true;
      fn();
    };

    const drain = () => {
      const fresh = xhr.responseText.slice(readPos);
      readPos = xhr.responseText.length;
      buffer += fresh;
      let sep: number;
      while ((sep = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const dataLine = frame.split('\n').find((l) => l.startsWith('data:'));
        if (!dataLine) continue;
        const json = dataLine.slice(5).trim();
        if (!json) continue;
        try {
          handlers.onEvent(JSON.parse(json));
        } catch {
          // Malformed frame — skip silently rather than killing the stream.
        }
      }
    };

    xhr.onreadystatechange = () => {
      if (xhr.readyState >= 3) drain();
      if (xhr.readyState === 4) {
        if (xhr.status >= 400) {
          finish(() => handlers.onError(`HTTP ${xhr.status}`));
        } else {
          finish(handlers.onComplete);
        }
      }
    };
    xhr.onerror = () => finish(() => handlers.onError('Network error'));
    xhr.ontimeout = () => finish(() => handlers.onError('Network timeout'));

    xhr.send(JSON.stringify(body));

    return {
      abort: () => {
        try {
          xhr.abort();
        } finally {
          finish(handlers.onComplete);
        }
      },
    };
  }
}

export const apiClient = new ApiClient();
