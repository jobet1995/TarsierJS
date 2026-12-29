// Platform-neutral streaming server-side rendering.
import type { AnyComponent } from '@tarsierjs/core';
import { createRoot, getOwner, runWithOwner } from '@tarsierjs/core';
import { renderChunks } from './rendering.js';

/**
 * Renders a root component as an async sequence of HTML chunks.
 *
 * Errors thrown by components propagate to the consumer when iterating.
 */
export function renderToStream(component: AnyComponent): AsyncIterable<string> {
  return {
    async *[Symbol.asyncIterator](): AsyncGenerator<string, void, unknown> {
      const state = createRoot((dispose) => {
        return {
          dispose,
          owner: getOwner(),
          iterator: renderChunks(component, new Map()),
        };
      });

      try {
        while (true) {
          const next = runWithOwner(state.owner, () => state.iterator.next());
          if (next.done === true) break;
          yield next.value;
        }
      } finally {
        state.dispose();
      }
    },
  };
}
