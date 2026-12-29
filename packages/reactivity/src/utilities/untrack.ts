// Reading reactive state without subscribing to it.
import { untrackInternal } from '../internal/engine.js';

/** Runs `fn` while temporarily clearing the tracking observer. */
export function untrack<T>(fn: () => T): T {
  return untrackInternal(fn);
}
