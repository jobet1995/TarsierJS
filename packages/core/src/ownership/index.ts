// Public ownership re-exports for @jobet1995/core.
//
// @jobet1995/reactivity owns the authoritative ownership and cleanup
// implementation. Core exposes it publicly and may add thin framework-facing
// adapters here later; it must never contain a second implementation.
export { createRoot, getOwner, onCleanup, runWithOwner } from '@jobet1995/reactivity';
export type { Owner } from '@jobet1995/reactivity';
