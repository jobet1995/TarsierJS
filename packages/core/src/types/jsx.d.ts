// Global JSX bridge for tooling that expects a global `JSX` namespace.
//
// Tarsier.js uses the automatic JSX runtime (`jsxImportSource: "@tarsierjs/core"`).
// TypeScript resolves JSX types from the module-scoped `JSX` namespace exported
// by `@tarsierjs/core/jsx-runtime`; this declaration file only mirrors that
// namespace globally for editors and tools that do not understand
// `jsxImportSource`.
//
// Note: `tsc` does not re-emit declaration input files, so this bridge is not
// part of the published `dist` output. The shipped, scoped namespace lives in
// `src/jsx-runtime/index.ts`.

import type { JSX as TarsierJSX } from '../jsx-runtime/index.js';

declare global {
  namespace JSX {
    type Element = TarsierJSX.Element;
    type ElementType = TarsierJSX.ElementType;
    type IntrinsicAttributes = TarsierJSX.IntrinsicAttributes;
    type ElementChildrenAttribute = TarsierJSX.ElementChildrenAttribute;
    type IntrinsicElements = TarsierJSX.IntrinsicElements;
  }
}
