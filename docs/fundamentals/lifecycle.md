---
title: Lifecycle
---

# Lifecycle

Tarsier.js has two lifecycle APIs, both integrated with reactive ownership:

| API                                        | Package                       | Behaviour                                                                                                          |
| ------------------------------------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `onMount(callback)`                        | `@jobet1995/core`             | Registers a callback during component rendering; runs after the component's first output is inserted into the DOM. |
| `onCleanup(cleanup)`                       | `@jobet1995/core` (re-export) | Re-exported from `@jobet1995/reactivity`; registers cleanup on the active owner or enclosing effect.               |
| `createRoot` / `getOwner` / `runWithOwner` | `@jobet1995/core` (re-export) | Re-exported from `@jobet1995/reactivity`.                                                                          |

## `onMount`

```tsx
import { onMount } from '@jobet1995/core';

function Panel() {
  onMount(() => {
    // Runs once, after the first DOM insertion
  });
  return <div>Panel</div>;
}
```

- `onMount` must be called during component rendering. Calling it outside a component render throws.
- The callback runs once, after the component's first render is in the DOM. It runs under the
  component instance's ownership scope.
- `onMount` calls registered after the component has already mounted are ignored.
- During server rendering `onMount` callbacks are not executed.

## `onCleanup` and ownership

`onCleanup` is the same function as `@jobet1995/reactivity`'s `onCleanup`; core only re-exports it.
Calling it registers a cleanup on the active owner or enclosing effect. Cleanups run when that owner
is disposed or the enclosing effect re-runs, in LIFO (reverse registration) order. Calling
`onCleanup` outside an active owner throws.

In a component, the render function executes inside a reactive effect owned by the component
instance:

1. Render runs; `onCleanup` callbacks registered during render are attached to that render scope.
2. The DOM is inserted and `onMount` callbacks run after the first render.
3. On a re-render, the previous render cleanups run before the component function runs again.
4. On unmount, the component's owners are disposed (running cleanups) and its DOM is removed.

`createRoot(callback)` creates an ownership scope and passes a `dispose` function; `getOwner()`
returns the active owner or `null`; `runWithOwner(owner, fn)` runs `fn` under an explicit owner and
restores the previous one. Disposal is idempotent.

## Server rendering

`onMount` is ignored while rendering to HTML; `onCleanup` callbacks run when the render root is
disposed (`renderToString` disposes its root before returning, and `renderToStream` disposes its root
when iteration finishes). See
[Custom renderers](/advanced/custom-renderers#server-rendering-and-hydration) for SSR and hydration
details.
