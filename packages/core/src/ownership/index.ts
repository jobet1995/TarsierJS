// Public ownership re-exports for @tarsierjs/core.
//
// @tarsierjs/reactivity owns the authoritative ownership and cleanup
// implementation. Core exposes it publicly and may add thin framework-facing
// adapters here later; it must never contain a second implementation.
export { createRoot, getOwner, onCleanup, runWithOwner } from '@tarsierjs/reactivity';
export type { Owner } from '@tarsierjs/reactivity';
