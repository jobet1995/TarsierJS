// Placeholder for reading reactive state without subscribing to it.
// TODO(Phase 1): run `fn` while temporarily clearing the tracking observer.
export function untrack<T>(fn: () => T): T {
  void fn;
  throw new Error('@tarsier/reactivity: untrack() is not implemented yet.');
}
