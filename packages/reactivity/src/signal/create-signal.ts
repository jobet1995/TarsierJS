// Placeholder for signal creation and dependency tracking.
// TODO(Phase 1): implement fine-grained signals with automatic dependency
// tracking and equal-value short-circuiting.
import type { Signal, SignalOptions } from './signal-types.js';

/**
 * Creates a reactive signal.
 *
 * @throws Error until the Phase 1 reactive engine is implemented.
 */
export function createSignal<T>(initialValue: T, options?: SignalOptions<T>): Signal<T> {
  void initialValue;
  void options;
  throw new Error('@tarsier/reactivity: createSignal() is not implemented yet.');
}
