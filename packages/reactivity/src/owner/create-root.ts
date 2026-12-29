// Creating reactive ownership roots.
import { createRootInternal } from '../internal/engine.js';
import type { Owner } from './owner-types.js';

export type RootCallback<T> = (dispose: () => void) => T;

/**
 * Creates a reactive ownership root.
 *
 * The callback runs with the new owner active and receives a `dispose`
 * function that tears down every effect, memo, and cleanup created beneath it.
 */
export function createRoot<T>(fn: RootCallback<T>): T {
  return createRootInternal(fn);
}

/** Re-exported for consumers that need to name owner instances explicitly. */
export type { Owner };
