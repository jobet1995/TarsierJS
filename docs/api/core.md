---
title: Core API
---

# `@tarsier/core` API

::: warning Status: scaffolding
Everything on this page is a typed placeholder. Runtime functions throw "not implemented" errors.
The list reflects the current source and may change while Phase 1 is implemented.
:::

## Planned exports

| Export                                                           | Kind     | Current state               |
| ---------------------------------------------------------------- | -------- | --------------------------- |
| `createApp`                                                      | function | Placeholder (throws)        |
| `createContext`, `useContext`                                    | function | Placeholder (throws)        |
| `onMount`                                                        | function | Placeholder (throws)        |
| `onCleanup`, `createRoot`, `getOwner`, `runWithOwner`            | function | Re-exported from reactivity |
| `App`, `AppOptions`, `RenderHandle`, `RendererAdapter`           | types    | Available                   |
| `Component`, `AnyComponent`, `ComponentProps`, `ComponentReturn` | types    | Available                   |
| `ComponentChild`, `ComponentChildren`, `EmptyProps`, `Props`     | types    | Available                   |
| `TarsierElement`, `CSSProperties`, `StyleValue`                  | types    | Available                   |
| `Context`, `Owner`                                               | types    | Available                   |

## JSX runtime subpaths

| Subpath                         | Exports                                    | Current state   |
| ------------------------------- | ------------------------------------------ | --------------- |
| `@tarsier/core/jsx-runtime`     | `jsx`, `jsxs`, `Fragment`, `JSX` namespace | Factories throw |
| `@tarsier/core/jsx-dev-runtime` | `jsxDEV`, `Fragment`, `JSX` namespace      | `jsxDEV` throws |

`Fragment` is the symbol `Symbol.for("tarsier.fragment")`. The `JSX` namespace is exported from the
runtime modules rather than declared globally. See [JSX](/fundamentals/jsx) for configuration.

## Renderer boundary

`createApp` accepts `AppOptions<Container>` with a `renderer: RendererAdapter<Container>` and an
opaque `container`. `@tarsier/core` does not ship a browser renderer; see
[Custom renderers](/advanced/custom-renderers).

## TODO

- [ ] Replace placeholder signatures with implemented, documented APIs.
- [ ] Generate this reference from declaration files or typedoc-style comments.
- [ ] Add usage examples only for implemented functions.
