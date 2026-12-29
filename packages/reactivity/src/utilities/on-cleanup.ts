// Placeholder for registering owner-bound cleanup callbacks.
// TODO(Phase 1): register `cleanup` with the active owner and run it when the
// owner is disposed or the enclosing effect re-runs.
export function onCleanup(cleanup: () => void): void {
  void cleanup;
  throw new Error('@tarsier/reactivity: onCleanup() is not implemented yet.');
}
