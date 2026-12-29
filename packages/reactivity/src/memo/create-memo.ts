// Derived, cached reactive values.
import { createMemoInternal } from '../internal/engine.js';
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
 * The computation tracks the signals and memos it reads and recomputes when
 * they change; dependents are notified only when the computed value changes.
 */
export function createMemo<T>(computation: () => T, options?: MemoOptions<T>): Accessor<T> {
  return createMemoInternal(computation, options);
}
