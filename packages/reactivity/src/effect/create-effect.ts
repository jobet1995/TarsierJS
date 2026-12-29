// Reactive effects: run immediately, track reads, and re-run when dependencies change.
import { createEffectInternal } from '../internal/engine.js';
import type { EffectCallback, EffectOptions } from './effect-types.js';

/**
 * Registers a reactive effect.
 *
 * The effect runs immediately and re-runs when any signal or memo read during
 * its execution changes. Cleanups are run before each re-run and when the
 * owning scope is disposed.
 */
export function createEffect(effect: EffectCallback, options?: EffectOptions): void {
  createEffectInternal(effect, options);
}
