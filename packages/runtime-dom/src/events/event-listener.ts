// DOM event listener binding placeholder.
// TODO(Phase 1): attach listeners, support handler arrays, and return a
// disposer that removes them without affecting other listeners.
import type { EventListenerValue } from './event-types.js';

/**
 * Adds one or more event listeners and returns a disposer that removes them.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function addEventListener<TEvent extends Event = Event>(
  target: EventTarget,
  type: string,
  listener: EventListenerValue<TEvent>,
  options?: AddEventListenerOptions | boolean,
): () => void {
  void target;
  void type;
  void listener;
  void options;
  throw new Error('@tarsier/runtime-dom: addEventListener() is not implemented yet.');
}
