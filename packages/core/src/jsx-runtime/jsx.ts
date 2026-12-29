// Automatic JSX runtime factory functions (placeholders).
// TODO(Phase 1): create real lightweight element descriptors and hand them to
// @tarsier/runtime-dom for direct DOM mounting.
import type { AnyComponent, TarsierElement } from '../types/component.js';

/** Tag names, components, and other values accepted in JSX tag position. */
export type JSXElementType = string | AnyComponent;

function fail(): never {
  throw new Error('@tarsier/core: the JSX runtime is not implemented yet.');
}

/**
 * JSX factory for a single child.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function jsx(type: JSXElementType, props: unknown, key?: string | number): TarsierElement {
  void type;
  void props;
  void key;
  return fail();
}

/**
 * JSX factory for multiple static children.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function jsxs(type: JSXElementType, props: unknown, key?: string | number): TarsierElement {
  void type;
  void props;
  void key;
  return fail();
}
