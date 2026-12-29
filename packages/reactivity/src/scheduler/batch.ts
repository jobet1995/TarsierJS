// Batched reactive updates.
import { batchInternal } from '../internal/engine.js';

/**
 * Defers effect notifications until `fn` returns, flushing each affected
 * observer once at the end of the outermost batch.
 */
export function batch<T>(fn: () => T): T {
  return batchInternal(fn);
}
