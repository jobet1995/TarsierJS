// Placeholder for derived, cached reactive values.
// TODO(Phase 1): implement memos that recompute lazily, cache their last value,
// and notify dependents only when the computed value changes.
import type { Accessor } from '../signal/signal-types.js';

/** Optional behaviour for `createMemo`. */
export interface MemoOptions<T> {
  /** Custom equality check used to decide whether the memo value changed. */
  readonly equals?: (previous: T, next: T) => boolean;
  /** Debug label used by developer tools. */
  readonly name?: string;
}

/**
 * Creates a memoized derived value.
 *
 * @throws Error until the Phase 1 reactive engine is implemented.
 */
export function createMemo<T>(computation: () => T, options?: MemoOptions<T>): Accessor<T> {
  void computation;
  void options;
  throw new Error('@tarsier/reactivity: createMemo() is not implemented yet.');
}
