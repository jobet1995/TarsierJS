// Reactive `show` directive placeholder.
// TODO(Phase 1): toggle visibility in place without recreating DOM nodes.

/** Reactive visibility source for the `show` directive. */
export type VisibilitySource = () => boolean;

/**
 * Binds an element's visibility to a reactive source and returns a disposer.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function applyShow(element: HTMLElement, visible: VisibilitySource): () => void {
  void element;
  void visible;
  throw new Error('@tarsier/runtime-dom: the show directive is not implemented yet.');
}
