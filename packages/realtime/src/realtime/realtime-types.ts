// Public types for the reactive realtime (WebSocket) client.
import type { Accessor } from '@tarsierjs/reactivity';

/** Connection lifecycle state. */
export type ConnectionStatus = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'closed';

/** A message received on a named realtime channel. */
export interface RealtimeMessage<TData = unknown> {
  readonly channel: string;
  readonly data: TData;
}

/** Options for `createRealtimeClient`. */
export interface RealtimeClientOptions {
  /** WebSocket endpoint URL. */
  readonly url: string;
  /** Optional WebSocket subprotocols. */
  readonly protocols?: readonly string[];
  /** Reconnect automatically after unexpected disconnects. Defaults to true. */
  readonly reconnect?: boolean;
  /** Maximum reconnect attempts. Defaults to 5. */
  readonly maxRetries?: number;
}

/** Reactive WebSocket-style client. */
export interface RealtimeClient {
  readonly status: Accessor<ConnectionStatus>;
  connect(): void;
  disconnect(): void;
  /** Sends a JSON message on `channel`. */
  send(channel: string, data: unknown): void;
  /** Subscribes to messages on `channel`; returns an unsubscribe function. */
  subscribe<TData = unknown>(
    channel: string,
    listener: (message: RealtimeMessage<TData>) => void,
  ): () => void;
}
