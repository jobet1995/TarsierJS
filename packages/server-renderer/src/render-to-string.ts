// Server-side rendering placeholder.
// TODO(Phase 4): render through platform-neutral interfaces and return an HTML
// string without touching browser-only DOM APIs.
import type { AnyComponent } from '@tarsier/core';

/**
 * Renders a root component to an HTML string.
 *
 * @throws Error until Phase 4 is implemented.
 */
export function renderToString(component: AnyComponent): string {
  void component;
  throw new Error('@tarsier/server-renderer: renderToString() is not implemented yet.');
}
