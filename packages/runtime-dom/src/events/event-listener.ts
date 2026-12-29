// DOM event listener binding helper.
import type { EventListenerValue } from './event-types.js';

/**
 * Adds one or more listeners and returns a disposer that removes only the
 * listeners added by this call.
 */
export function addEventListener<TEvent extends Event = Event>(
  target: EventTarget,
  type: string,
  listener: EventListenerValue<TEvent>,
  options?: AddEventListenerOptions | boolean,
): () => void {
  const handlers: ((event: TEvent) => void)[] = [];
  if (typeof listener === 'function') {
    handlers.push(listener);
  } else if (Array.isArray(listener)) {
    for (const item of listener) {
      if (typeof item === 'function') handlers.push(item);
    }
  }

  for (const handler of handlers) {
    target.addEventListener(type, handler as EventListener, options);
  }

  let active = true;
  return () => {
    if (!active) return;
    active = false;
    for (const handler of handlers) {
      target.removeEventListener(type, handler as EventListener, options);
    }
  };
}
