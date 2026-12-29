// Reading the active reactive owner.
import { getOwnerInternal } from '../internal/engine.js';
import type { Owner } from './owner-types.js';

/** Returns the owner currently executing, or `null` when there is none. */
export function getOwner(): Owner | null {
  return getOwnerInternal();
}
