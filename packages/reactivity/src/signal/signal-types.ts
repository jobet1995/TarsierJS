// Public types for reactive signals.

/** Reads the current value of a signal. */
export type Accessor<T> = () => T;

/**
 * Updates a signal. Accepts either a replacement value or an updater that
 * receives the previous value.
 */
export type Setter<T> = (value: T | ((previous: T) => T)) => T;

/** A readable and writable reactive value returned by `createSignal`. */
export type Signal<T> = readonly [get: Accessor<T>, set: Setter<T>];

/** Optional behaviour for `createSignal`. */
export interface SignalOptions<T> {
  /** Custom equality check used to decide whether a value actually changed. */
  readonly equals?: (previous: T, next: T) => boolean;
  /** Debug label used by developer tools. */
  readonly name?: string;
}
