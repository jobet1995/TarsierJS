// Placeholder for reactive effects.
// TODO(Phase 1): implement effects that subscribe to every signal read during
// their synchronous execution and re-run through the scheduler.
import type { EffectCallback, EffectOptions } from './effect-types.js';

/**
 * Registers a reactive effect.
 *
 * @throws Error until the Phase 1 reactive engine is implemented.
 */
export function createEffect(effect: EffectCallback, options?: EffectOptions): void {
  void effect;
  void options;
  throw new Error('@tarsier/reactivity: createEffect() is not implemented yet.');
}
