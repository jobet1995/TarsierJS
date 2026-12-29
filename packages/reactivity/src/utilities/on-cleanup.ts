// Owner-bound cleanup callbacks.
import { onCleanupInternal } from '../internal/engine.js';

/**
 * Registers a cleanup callback with the active owner (or enclosing effect).
 * It runs when that owner is disposed or when the enclosing effect re-runs.
 */
export function onCleanup(cleanup: () => void): void {
  onCleanupInternal(cleanup);
}
