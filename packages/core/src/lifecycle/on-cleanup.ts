// Lifecycle cleanup re-export.
//
// Ownership and cleanup are implemented by @jobet1995/reactivity. Core only
// exposes the public API; never add a second cleanup implementation here.
export { onCleanup } from '@jobet1995/reactivity';
