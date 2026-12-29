// Development JSX runtime entry point for Tarsier.js (`jsx: "react-jsxdev"`).
import { createElementDescriptor } from '../internal/elements.js';
import type { JSXElementType } from '../jsx-runtime/jsx.js';
import type { TarsierElement } from '../types/component.js';

export { Fragment } from '../jsx-runtime/fragment.js';
export type { JSX } from '../jsx-runtime/index.js';

/** Development JSX factory. */
export function jsxDEV(
  type: JSXElementType,
  props: unknown,
  key: string | number | undefined,
  isStaticChildren: boolean,
  source?: unknown,
  self?: unknown,
): TarsierElement {
  void isStaticChildren;
  void source;
  void self;
  return createElementDescriptor(type, props, key);
}
