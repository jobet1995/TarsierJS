// Platform-neutral server-side rendering to a string.
import type { AnyComponent } from '@tarsier/core';
import { createRoot } from '@tarsier/core';
import { renderRootString } from './rendering.js';

/** Renders a root component to an HTML string without browser-only APIs. */
export function renderToString(component: AnyComponent): string {
  let html = '';
  const dispose = createRoot((disposeRoot) => {
    html = renderRootString(component);
    return disposeRoot;
  });
  dispose();
  return html;
}
