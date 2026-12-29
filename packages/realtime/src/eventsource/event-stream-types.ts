// Public types for the reactive Server-Sent Events stream client.
import type { Accessor } from '@tarsierjs/reactivity';
import type { ConnectionStatus } from '../realtime/realtime-types.js';

/** Options for `createEventStream`. */
export interface EventStreamOptions {
  /** SSE endpoint URL. */
  readonly url: string;
  /** Send credentials with cross-origin requests. Defaults to false. */
  readonly withCredentials?: boolean;
}

/** Reactive Server-Sent Events stream. */
export interface EventStream {
  readonly status: Accessor<ConnectionStatus>;
  /** Listens for a named event; returns an unsubscribe function. */
  on<TData = unknown>(event: string, listener: (data: TData) => void): () => void;
  close(): void;
}
