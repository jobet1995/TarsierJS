// Reactive signals with automatic dependency tracking and equality checks.
import { createSignalInternal } from '../internal/engine.js';
import type { Signal, SignalOptions } from './signal-types.js';

/**
 * Creates a reactive signal.
 *
 * Reading the getter inside an effect or memo subscribes that observer; the
 * setter notifies subscribers only when the value changes.
 */
export function createSignal<T>(initialValue: T, options?: SignalOptions<T>): Signal<T> {
  return createSignalInternal(initialValue, options);
}
