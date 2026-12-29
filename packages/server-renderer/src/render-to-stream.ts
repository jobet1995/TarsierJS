// Streaming server-side rendering placeholder.
// TODO(Phase 4): stream HTML chunks as async iterable values using the same
// platform-neutral rendering interfaces as `renderToString`.
import type { AnyComponent } from '@tarsier/core';

/**
 * Renders a root component as an async sequence of HTML chunks.
 *
 * @throws Error until Phase 4 is implemented.
 */
export function renderToStream(component: AnyComponent): AsyncIterable<string> {
  void component;
  throw new Error('@tarsier/server-renderer: renderToStream() is not implemented yet.');
}
