// Reactive WebSocket client with JSON channel envelopes and reconnect logic.
import { createSignal } from '@jobet1995/reactivity';
import type {
  ConnectionStatus,
  RealtimeClient,
  RealtimeClientOptions,
  RealtimeMessage,
} from './realtime-types.js';

interface MessageEventLike {
  readonly data?: unknown;
}

interface WebSocketLike {
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onopen?: ((event?: unknown) => void) | null;
  onmessage?: ((event: MessageEventLike) => void) | null;
  onclose?: ((event?: unknown) => void) | null;
  onerror?: ((event?: unknown) => void) | null;
  addEventListener?: (type: string, listener: (event: unknown) => void) => void;
  removeEventListener?: (type: string, listener: (event: unknown) => void) => void;
}

type WebSocketConstructor = new (url: string, protocols?: readonly string[]) => WebSocketLike;

interface TimerFunctions {
  setTimeout(handler: () => void, timeout: number): unknown;
  clearTimeout(handle: unknown): void;
}

interface SocketHandlers {
  onOpen(): void;
  onMessage(event: unknown): void;
  onClose(): void;
  onError(event: unknown): void;
}

const DEFAULT_MAX_RETRIES = 5;
const BASE_RECONNECT_DELAY = 1000;
const MAX_RECONNECT_DELAY = 30000;

function resolveWebSocket(): WebSocketConstructor {
  const candidate = (globalThis as unknown as { WebSocket?: unknown }).WebSocket;
  if (typeof candidate !== 'function') {
    throw new Error(
      '@jobet1995/realtime: WebSocket is not available. Provide a global WebSocket implementation.',
    );
  }
  return candidate as WebSocketConstructor;
}

function getTimers(): TimerFunctions {
  const scope = globalThis as unknown as {
    setTimeout?: unknown;
    clearTimeout?: unknown;
  };
  if (typeof scope.setTimeout !== 'function' || typeof scope.clearTimeout !== 'function') {
    throw new Error('@jobet1995/realtime: timer functions are not available.');
  }
  return scope as unknown as TimerFunctions;
}

function attachSocket(socket: WebSocketLike, handlers: SocketHandlers): () => void {
  const seen = new WeakSet<object>();
  const run = (event: unknown, callback: () => void): void => {
    if (typeof event === 'object' && event !== null) {
      if (seen.has(event)) return;
      seen.add(event);
    }
    callback();
  };

  const onOpen = (event?: unknown): void => {
    run(event, () => handlers.onOpen());
  };
  const onMessage = (event: unknown): void => {
    run(event, () => handlers.onMessage(event));
  };
  const onClose = (event?: unknown): void => {
    run(event, () => handlers.onClose());
  };
  const onError = (event?: unknown): void => {
    run(event, () => handlers.onError(event));
  };

  socket.onopen = onOpen;
  socket.onmessage = (event) => onMessage(event);
  socket.onclose = onClose;
  socket.onerror = onError;

  const add = socket.addEventListener;
  const remove = socket.removeEventListener;
  if (typeof add === 'function') {
    add.call(socket, 'open', onOpen);
    add.call(socket, 'message', onMessage);
    add.call(socket, 'close', onClose);
    add.call(socket, 'error', onError);
  }

  return () => {
    socket.onopen = null;
    socket.onmessage = null;
    socket.onclose = null;
    socket.onerror = null;
    if (typeof remove === 'function') {
      remove.call(socket, 'open', onOpen);
      remove.call(socket, 'message', onMessage);
      remove.call(socket, 'close', onClose);
      remove.call(socket, 'error', onError);
    }
  };
}

function isEnvelope(value: unknown): value is { readonly channel: string; readonly data: unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'channel' in value &&
    typeof (value as { channel?: unknown }).channel === 'string'
  );
}

/**
 * Creates a reactive realtime (WebSocket) client.
 *
 * No connection is opened until `connect()` is called, making creation
 * SSR-safe. Incoming JSON frames are expected to have the shape
 * `{ "channel": string, "data": unknown }`; outgoing `send()` frames use the
 * same envelope.
 */
export function createRealtimeClient(options: RealtimeClientOptions): RealtimeClient {
  const reconnectEnabled = options.reconnect !== false;
  const configuredMaxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const maxRetries = Number.isFinite(configuredMaxRetries)
    ? Math.max(0, Math.floor(configuredMaxRetries))
    : DEFAULT_MAX_RETRIES;
  const [status, setStatusSignal] = createSignal<ConnectionStatus>('idle', {
    name: 'realtime.status',
  });
  const channels = new Map<string, Set<(message: RealtimeMessage<unknown>) => void>>();

  let socket: WebSocketLike | null = null;
  let detachSocket: (() => void) | null = null;
  let retryTimer: unknown = null;
  let retryAttempts = 0;
  let manuallyClosed = false;

  function setStatus(next: ConnectionStatus): void {
    setStatusSignal(next);
  }

  function cancelRetryTimer(): void {
    if (retryTimer === null) return;
    const timer = retryTimer;
    retryTimer = null;
    try {
      getTimers().clearTimeout(timer);
    } catch {
      // Ignore environments without timers when cancelling.
    }
  }

  function reconnectDelay(attempt: number): number {
    const exponent = Math.max(0, attempt - 1);
    return Math.min(MAX_RECONNECT_DELAY, BASE_RECONNECT_DELAY * 2 ** exponent);
  }

  function dispatchIncoming(raw: unknown): void {
    let parsed: unknown = raw;
    if (typeof raw === 'string') {
      try {
        parsed = JSON.parse(raw) as unknown;
      } catch {
        return;
      }
    }
    if (!isEnvelope(parsed)) return;

    const listeners = channels.get(parsed.channel);
    if (listeners === undefined) return;
    const message: RealtimeMessage<unknown> = { channel: parsed.channel, data: parsed.data };
    for (const listener of [...listeners]) {
      if (listeners.has(listener)) listener(message);
    }
  }

  function scheduleReconnect(): void {
    if (manuallyClosed || retryTimer !== null) return;
    if (!reconnectEnabled || retryAttempts >= maxRetries) {
      setStatus('closed');
      return;
    }

    retryAttempts += 1;
    setStatus('reconnecting');
    const delay = reconnectDelay(retryAttempts);
    try {
      retryTimer = getTimers().setTimeout(() => {
        retryTimer = null;
        if (manuallyClosed) return;
        attemptOpen('reconnecting', true);
      }, delay);
    } catch {
      setStatus('closed');
    }
  }

  function handleDisconnect(): void {
    if (manuallyClosed) {
      setStatus('closed');
      return;
    }
    scheduleReconnect();
  }

  function attemptOpen(initialStatus: ConnectionStatus, fromReconnect: boolean): void {
    if (manuallyClosed) return;
    let Constructor: WebSocketConstructor;
    try {
      Constructor = resolveWebSocket();
    } catch (error) {
      if (!fromReconnect) {
        setStatus('closed');
        throw error;
      }
      scheduleReconnect();
      return;
    }

    setStatus(initialStatus);

    let nextSocket: WebSocketLike;
    try {
      const protocols = options.protocols;
      nextSocket =
        protocols !== undefined && protocols.length > 0
          ? new Constructor(options.url, [...protocols])
          : new Constructor(options.url);
    } catch (error) {
      if (!fromReconnect) {
        setStatus('closed');
        throw error;
      }
      scheduleReconnect();
      return;
    }

    socket = nextSocket;
    detachSocket = attachSocket(nextSocket, {
      onOpen(): void {
        if (socket !== nextSocket) return;
        retryAttempts = 0;
        setStatus('open');
      },
      onMessage(event: unknown): void {
        if (socket !== nextSocket) return;
        if (typeof event === 'object' && event !== null && 'data' in event) {
          dispatchIncoming((event as MessageEventLike).data);
        } else {
          dispatchIncoming(event);
        }
      },
      onClose(): void {
        if (socket !== nextSocket) return;
        const detach = detachSocket;
        detachSocket = null;
        socket = null;
        detach?.();
        handleDisconnect();
      },
      onError(): void {
        if (socket !== nextSocket) return;
        const detach = detachSocket;
        detachSocket = null;
        socket = null;
        detach?.();
        try {
          nextSocket.close();
        } catch {
          // Ignore close failures while handling an error.
        }
        handleDisconnect();
      },
    });
  }

  function connect(): void {
    if (
      socket !== null &&
      (status() === 'connecting' || status() === 'open' || status() === 'reconnecting')
    ) {
      return;
    }
    cancelRetryTimer();
    manuallyClosed = false;
    retryAttempts = 0;
    attemptOpen('connecting', false);
  }

  function disconnect(): void {
    manuallyClosed = true;
    cancelRetryTimer();
    if (socket !== null) {
      const current = socket;
      socket = null;
      const detach = detachSocket;
      detachSocket = null;
      detach?.();
      try {
        current.close();
      } catch {
        // Ignore close failures during disconnect.
      }
    }
    setStatus('closed');
  }

  return {
    status,

    connect,

    disconnect,

    send(channel: string, data: unknown): void {
      const current = socket;
      if (current === null) {
        throw new Error('@jobet1995/realtime: cannot send before connect().');
      }
      current.send(JSON.stringify({ channel, data }));
    },

    subscribe<TData = unknown>(
      channel: string,
      listener: (message: RealtimeMessage<TData>) => void,
    ): () => void {
      let listeners = channels.get(channel);
      if (listeners === undefined) {
        listeners = new Set();
        channels.set(channel, listeners);
      }
      const entry = (message: RealtimeMessage<unknown>): void => {
        listener({ channel: message.channel, data: message.data as TData });
      };
      listeners.add(entry);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        const current = channels.get(channel);
        if (current === undefined) return;
        current.delete(entry);
        if (current.size === 0) channels.delete(channel);
      };
    },
  };
}
