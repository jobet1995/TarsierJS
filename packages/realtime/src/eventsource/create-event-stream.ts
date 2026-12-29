// Server-Sent Events client placeholder.
// TODO(Phase 5): parse SSE event frames (event, data, id, retry), reconnect
// with Last-Event-ID, expose reactive status, and keep DOM-only globals out of
// module scope.
import type { EventStream, EventStreamOptions } from './event-stream-types.js';

/**
 * Creates a reactive Server-Sent Events stream.
 *
 * @throws Error until the Phase 5 realtime layer is implemented.
 */
export function createEventStream(options: EventStreamOptions): EventStream {
  void options;
  throw new Error('@tarsier/realtime: createEventStream() is not implemented yet.');
}
