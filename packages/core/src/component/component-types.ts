// Component-facing re-exports of the core component type definitions.
// Canonical definitions live in `src/types/component.ts` so the JSX runtime can
// import them without creating a module cycle.
export type {
  AnyComponent,
  Component,
  ComponentChild,
  ComponentChildren,
  ComponentProps,
  ComponentReturn,
  CSSProperties,
  EmptyProps,
  Props,
  StyleValue,
  TarsierElement,
} from '../types/component.js';
