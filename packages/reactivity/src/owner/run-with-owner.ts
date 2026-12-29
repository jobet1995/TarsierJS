// Placeholder for running work under an explicit reactive owner.
// TODO(Phase 1): temporarily push `owner` onto the ownership stack while `fn`
// executes and restore the previous owner afterwards.
import type { Owner } from './owner-types.js';

/**
 * Runs `fn` with `owner` as the active ownership scope.
 *
 * @throws Error until the Phase 1 reactive engine is implemented.
 */
export function runWithOwner<T>(owner: Owner | null, fn: () => T): T {
  void owner;
  void fn;
  throw new Error('@tarsier/reactivity: runWithOwner() is not implemented yet.');
}
