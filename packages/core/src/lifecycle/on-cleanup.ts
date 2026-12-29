// Lifecycle cleanup re-export.
//
// Ownership and cleanup are implemented by @tarsierjs/reactivity. Core only
// exposes the public API; never add a second cleanup implementation here.
export { onCleanup } from '@tarsierjs/reactivity';
