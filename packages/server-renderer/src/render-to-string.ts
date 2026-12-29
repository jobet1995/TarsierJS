// Platform-neutral server-side rendering to a string.
import type { AnyComponent } from '@jobet1995/core';
import { createRoot } from '@jobet1995/core';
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
