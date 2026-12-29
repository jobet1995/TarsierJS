// Public types for reactive ownership and disposal.

/**
 * A reactive ownership scope. Owners track effects, memos, and cleanup
 * callbacks created beneath them so they can be disposed together.
 *
 * @remarks
 * This module is the authoritative ownership implementation for the whole
 * framework. `@tarsierjs/core` only re-exports these APIs.
 */
export interface Owner {
  /** Disposes every effect, memo, and cleanup registered under this owner. */
  dispose(): void;
}
