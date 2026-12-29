// Running work under an explicit reactive owner.
import { runWithOwnerInternal } from '../internal/engine.js';
import type { Owner } from './owner-types.js';

/**
 * Runs `fn` with `owner` as the active ownership scope and restores the
 * previous owner afterwards.
 */
export function runWithOwner<T>(owner: Owner | null, fn: () => T): T {
  return runWithOwnerInternal(owner, fn);
}
