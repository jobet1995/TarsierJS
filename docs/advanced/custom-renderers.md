---
title: Custom renderers
---

# Custom renderers

::: warning Status: interface only (Phase 1)
The renderer adapter boundary is typed in `@tarsier/core`, and `@tarsier/runtime-dom` exposes a
placeholder `createRenderer()`. Neither can mount anything yet.
:::

`@tarsier/core` never imports a browser runtime. Instead, `createApp` receives a platform adapter
through `AppOptions`:

```ts
import type { AppOptions, RendererAdapter } from '@tarsier/core';

// RendererAdapter<Container> = {
//   mount(component: AnyComponent, container: Container): RenderHandle;
// };
//
// AppOptions<Container> = {
//   readonly renderer: RendererAdapter<Container>;
//   readonly container: Container;
// };
```

The browser implementation lives in `@tarsier/runtime-dom`:

- `DomRenderer` is `RendererAdapter<Element | DocumentFragment>`.
- `createRenderer()` returns a `DomRenderer` (currently throws).
- `mount`, `unmount`, `insert`, element/attribute helpers, directives, and dynamic bindings are
  placeholders with browser DOM types.

## Why the boundary exists

- It prevents a dependency cycle: `@tarsier/runtime-dom` depends on `@tarsier/core`, never the
  reverse.
- It keeps `@tarsier/core` and `@tarsier/server-renderer` platform-neutral.
- It leaves room for non-DOM targets (tests, native shells, or server rendering) without changing
  `createApp`.

## TODO

- [ ] Implement `createRenderer` and verify the adapter contract against `createApp`.
- [ ] Define the custom renderer contract in detail once a second renderer exists.
- [ ] Document how SSR hydration plugs into this boundary (Phase 4).
