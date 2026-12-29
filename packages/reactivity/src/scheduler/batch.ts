// Placeholder for batched reactive updates.
// TODO(Phase 1): defer effect notifications until `fn` completes, then flush
// each affected observer once.
export function batch<T>(fn: () => T): T {
  void fn;
  throw new Error('@tarsier/reactivity: batch() is not implemented yet.');
}
