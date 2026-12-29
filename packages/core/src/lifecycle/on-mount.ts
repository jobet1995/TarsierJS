// Lifecycle hook placeholder.
// TODO(Phase 1): run the callback after the component is mounted and tie it to
// the component's reactive owner.
export function onMount(callback: () => void): void {
  void callback;
  throw new Error('@tarsier/core: onMount() is not implemented yet.');
}
