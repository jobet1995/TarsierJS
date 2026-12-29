// Automatic JSX runtime factory functions.
import { createElementDescriptor } from '../internal/elements.js';
import type { AnyComponent, TarsierElement } from '../types/component.js';
import type { Fragment } from './fragment.js';

/** Tag names, components, and other values accepted in JSX tag position. */
export type JSXElementType = string | AnyComponent | typeof Fragment;

/** JSX factory for a single child. */
export function jsx(type: JSXElementType, props: unknown, key?: string | number): TarsierElement {
  return createElementDescriptor(type, props, key);
}

/** JSX factory for multiple static children. */
export function jsxs(type: JSXElementType, props: unknown, key?: string | number): TarsierElement {
  return createElementDescriptor(type, props, key);
}
