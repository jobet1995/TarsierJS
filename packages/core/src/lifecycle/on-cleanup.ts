// Lifecycle cleanup re-export.
//
// Ownership and cleanup are implemented by @tarsier/reactivity. Core only
// exposes the public API; never add a second cleanup implementation here.
export { onCleanup } from '@tarsier/reactivity';
