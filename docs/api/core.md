---
title: Core API
---

# `@tarsierjs/core` API

`@tarsierjs/core` provides public framework APIs, the automatic JSX runtime, components, context,
lifecycle hooks, and the renderer adapter boundary. It is platform-neutral; browser rendering lives
in `@tarsierjs/runtime-dom` and server rendering in `@tarsierjs/server-renderer`.

## Exports

| Export                                                           | Kind     | Summary                                                                                                                                                                                               |
| ---------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createApp`                                                      | function | Creates an app around a root component and a `RendererAdapter`; `mount()` creates an ownership root and throws if already mounted; `unmount()` is idempotent and remounting after unmount is allowed. |
| `createContext`, `useContext`                                    | function | `createContext(defaultValue)` returns `{ id, defaultValue, Provider }`; `useContext(context)` returns the nearest provided value or the default.                                                      |
| `onMount`                                                        | function | Registers a callback during component rendering that runs after the first DOM insertion; throws outside rendering.                                                                                    |
| `onCleanup`, `createRoot`, `getOwner`, `runWithOwner`            | function | Re-exported from `@tarsierjs/reactivity`.                                                                                                                                                             |
| `App`, `AppOptions`, `RenderHandle`, `RendererAdapter`           | types    | Application and renderer adapter contracts.                                                                                                                                                           |
| `Component`, `AnyComponent`, `ComponentProps`, `ComponentReturn` | types    | Function component types: `(props) => TarsierElement \| null`.                                                                                                                                        |
| `ComponentChild`, `ComponentChildren`, `EmptyProps`, `Props`     | types    | Child and props helper types.                                                                                                                                                                         |
| `TarsierElement`, `CSSProperties`, `StyleValue`                  | types    | Opaque element handle and style types.                                                                                                                                                                |
| `Context`, `Owner`                                               | types    | Context handle and ownership scope.                                                                                                                                                                   |

## Components and props

A component is a plain function `(props) => TarsierElement | null`. Returning `null` renders
nothing; returning anything else throws. Props are passed as a plain object (with `key` stripped) and
`children` is a normal prop. `Component<P>` defaults to `EmptyProps`. See
[Components](/fundamentals/components) and [Props](/fundamentals/props).

## JSX runtime subpaths

| Subpath                           | Exports                                    | Behaviour                                                                        |
| --------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| `@tarsierjs/core/jsx-runtime`     | `jsx`, `jsxs`, `Fragment`, `JSX` namespace | Create element descriptors (`$$typeof`, `type`, `props`, `key`).                 |
| `@tarsierjs/core/jsx-dev-runtime` | `jsxDEV`, `Fragment`, `JSX` namespace      | Development factory; ignores dev-only arguments and creates the same descriptor. |

`Fragment` is the symbol `Symbol.for("tarsier.fragment")`. The `JSX` namespace is exported from the
runtime modules rather than declared globally. See [JSX](/fundamentals/jsx) for configuration.

## Context

`const Theme = createContext('light')` returns a context with a `Provider` component. Render
`<Theme.Provider value={...}>...</Theme.Provider>` to supply a value; `useContext(Theme)` returns the
nearest provider's value or the default. Reactive values work by passing signal accessors (functions)
through context. See [Context](/advanced/context).

## Application lifecycle and renderer boundary

`createApp(root, { renderer, container })` creates an ownership root around
`renderer.mount(root, container)`. `mount()` throws if the app is already mounted. `unmount()`
unmounts the renderer handle and disposes the ownership root; it is safe to call repeatedly, and the
app can be mounted again after unmounting.

`@tarsierjs/core` does not ship a browser renderer. `@tarsierjs/runtime-dom` implements
`RendererAdapter` with `createRenderer()`, and [Custom renderers](/advanced/custom-renderers)
documents the boundary, the DOM runtime, and SSR hydration.
