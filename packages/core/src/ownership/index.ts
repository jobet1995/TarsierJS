// Public ownership re-exports for @tarsier/core.
//
// @tarsier/reactivity owns the authoritative ownership and cleanup
// implementation. Core exposes it publicly and may add thin framework-facing
// adapters here later; it must never contain a second implementation.
export { createRoot, getOwner, onCleanup, runWithOwner } from '@tarsier/reactivity';
export type { Owner } from '@tarsier/reactivity';
