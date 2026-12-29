// Development JSX runtime entry point for Tarsier.js (`jsx: "react-jsxdev"`).
import type { JSXElementType } from '../jsx-runtime/jsx.js';
import type { TarsierElement } from '../types/component.js';

export { Fragment } from '../jsx-runtime/fragment.js';
export type { JSX } from '../jsx-runtime/index.js';

/**
 * Development JSX factory.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function jsxDEV(
  type: JSXElementType,
  props: unknown,
  key: string | number | undefined,
  isStaticChildren: boolean,
  source?: unknown,
  self?: unknown,
): TarsierElement {
  void type;
  void props;
  void key;
  void isStaticChildren;
  void source;
  void self;
  throw new Error('@tarsier/core: the JSX development runtime is not implemented yet.');
}
