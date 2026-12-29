// Reactive `show` directive.
import { createEffect, createRoot } from '@tarsierjs/reactivity';

/** Reactive visibility source for the `show` directive. */
export type VisibilitySource = () => boolean;

/**
 * Binds an element's visibility to a reactive source. Toggles inline display
 * in place without recreating the element and returns a disposer.
 */
export function applyShow(element: HTMLElement, visible: VisibilitySource): () => void {
  const originalDisplay = element.style.display;
  const dispose = createRoot((disposeRoot) => {
    createEffect(() => {
      element.style.display = visible() ? originalDisplay : 'none';
    });
    return disposeRoot;
  });

  let active = true;
  return () => {
    if (!active) return;
    active = false;
    dispose();
    element.style.display = originalDisplay;
  };
}
