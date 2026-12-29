// Curated public API surface of @jobet1995/core.
//
// The package root re-exports this module. The automatic JSX runtime is exposed
// separately through the `@jobet1995/core/jsx-runtime` and
// `@jobet1995/core/jsx-dev-runtime` subpaths.

export { createApp } from './app/create-app.js';
export type { App, AppOptions, RenderHandle, RendererAdapter } from './app/app-types.js';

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
} from './types/component.js';

export { createContext, useContext } from './context/create-context.js';
export type { Context, ContextProviderProps } from './context/context-types.js';

export { onMount } from './lifecycle/on-mount.js';
export { onCleanup } from './lifecycle/on-cleanup.js';

// Ownership and cleanup are re-exported from @jobet1995/reactivity. Core does
// not implement its own ownership system.
export { createRoot, getOwner, runWithOwner } from './ownership/index.js';
export type { Owner } from './ownership/index.js';
