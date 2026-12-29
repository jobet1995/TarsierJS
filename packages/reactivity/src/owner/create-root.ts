// Placeholder for creating a reactive ownership root.
// TODO(Phase 1): create an owner, run `fn` with it as the active owner, and
// dispose everything created under it when `dispose` is called.
import type { Owner } from './owner-types.js';

export type RootCallback<T> = (dispose: () => void) => T;

/**
 * Creates a detached reactive ownership root.
 *
 * @throws Error until the Phase 1 reactive engine is implemented.
 */
export function createRoot<T>(fn: RootCallback<T>): T {
  void fn;
  throw new Error('@tarsier/reactivity: createRoot() is not implemented yet.');
}

/** Re-exported for consumers that need to name owner instances explicitly. */
export type { Owner };
