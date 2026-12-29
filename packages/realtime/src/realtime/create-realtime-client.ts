// Realtime client placeholder.
// TODO(Phase 5): implement connect/disconnect with a platform WebSocket
// implementation passed in or resolved at runtime, JSON channel envelopes,
// automatic reconnect with backoff, and reactive connection status backed by
// @tarsier/reactivity. Keep DOM-only globals out of module scope.
import type { RealtimeClient, RealtimeClientOptions } from './realtime-types.js';

/**
 * Creates a reactive realtime client.
 *
 * @throws Error until the Phase 5 realtime layer is implemented.
 */
export function createRealtimeClient(options: RealtimeClientOptions): RealtimeClient {
  void options;
  throw new Error('@tarsier/realtime: createRealtimeClient() is not implemented yet.');
}
