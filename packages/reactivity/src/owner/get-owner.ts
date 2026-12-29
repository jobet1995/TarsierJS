// Placeholder for reading the active reactive owner.
// TODO(Phase 1): return the owner on top of the ownership stack.
import type { Owner } from './owner-types.js';

/**
 * Returns the owner currently executing, or `null` when there is none.
 *
 * @throws Error until the Phase 1 reactive engine is implemented.
 */
export function getOwner(): Owner | null {
  throw new Error('@tarsier/reactivity: getOwner() is not implemented yet.');
}
