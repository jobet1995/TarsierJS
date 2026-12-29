---
title: Custom renderers
---

# Custom renderers

`@jobet1995/core` never imports a browser runtime. Instead, `createApp` receives a platform adapter
through `AppOptions`:

```ts
import type { AppOptions, RendererAdapter } from '@jobet1995/core';

// RendererAdapter<Container> = {
//   mount(component: AnyComponent, container: Container): RenderHandle;
// };
//
// AppOptions<Container> = {
//   readonly renderer: RendererAdapter<Container>;
//   readonly container: Container;
// };
```

`createApp(root, { renderer, container })`:

- `mount()` creates a reactive ownership root, calls `renderer.mount(root, container)`, and stores
  the returned `RenderHandle`. Calling `mount()` while mounted throws.
- `unmount()` calls the handle's `unmount()` and then disposes the ownership root. It is idempotent
  and does nothing before mount; the same app can be mounted again after unmounting.

## Browser DOM renderer

`@jobet1995/runtime-dom` implements the adapter:

```ts
import { createApp } from '@jobet1995/core';
import { createRenderer } from '@jobet1995/runtime-dom';

const app = createApp(App, {
  renderer: createRenderer(),
  container: document.getElementById('app')!,
});
app.mount();
```

- `createRenderer(options?)` returns `DomRenderer` (`RendererAdapter<Element | DocumentFragment>`).
  `options.document` overrides the document used to create nodes; otherwise the container's
  `ownerDocument` or the global `document` is used.
- `mount(component, container)` mounts directly and returns an idempotent `RenderHandle`;
  `unmount(container)` unmounts whatever tree is mounted in that container. Mounting into a container
  that already has a Tarsier tree unmounts the previous one first.
- The renderer creates real DOM nodes directly (no retained virtual DOM). It reconciles children by
  index and reuses a node in place when the rendered value kind, tag, key, or component type matches;
  otherwise it unmounts and creates the replacement.
- Components render inside a reactive effect: changed props or context, or signals read directly
  during render, re-run the component. Compiler-generated dynamic thunks (`() => expression`) are
  bound to per-attribute and per-child effects, so they update only the affected DOM node without
  re-running the component. See [JSX](/fundamentals/jsx).
- Elements support HTML/SVG creation, attributes and properties, `class`/`className`, `style`, event
  handlers (`onClick`, or arrays of listeners), and `ref` (callback or `{ current }`).

### Low-level runtime exports

`@jobet1995/runtime-dom` also exports the building blocks used by bindings and custom integrations:

| Export                                                | Purpose                                                                                                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `mount`, `unmount`, `insert`                          | Mount/unmount trees and insert a node before an anchor (or append).                                                                         |
| `createElement`, `createTextNode`, `createFragment`   | DOM node creation helpers with an optional `Document`.                                                                                      |
| `setAttribute`, `setProperty`, `setClass`, `setStyle` | Attribute/property/class/style helpers (`setAttribute` removes on `null`/`undefined`/`false`, writes an empty boolean attribute on `true`). |
| `addEventListener`                                    | Adds a listener or array of listeners and returns a disposer that removes only those listeners.                                             |
| `applyShow(element, visible)`                         | Toggles inline `display` between the original value and `none`; returns a disposer that restores the original display.                      |
| `applyRef(value, ref)`                                | Assigns a callback or `{ current }` ref.                                                                                                    |
| `createDynamicChild(parent, source, anchor?)`         | Binds a reactive child source to DOM nodes with a fine-grained effect; returns a disposer that removes the binding and its current nodes.   |
| `createDynamicAttribute(element, name, source)`       | Binds one attribute (`class`/`style` aware) to a reactive source; returns a disposer that stops updates.                                    |

## Server rendering and hydration

`@jobet1995/server-renderer` is platform-neutral (no browser DOM APIs) and exports:

- `renderToString(component)` renders a component tree to an HTML string. It creates an ownership
  root, renders, and disposes the root before returning (so `onCleanup` runs; `onMount` does not run
  during SSR).
- `renderToStream(component)` returns an `AsyncIterable<string>` yielding lazy HTML chunks (for
  example `"<section>"`, child content, `"</section>"`). Component errors propagate to the consumer
  while iterating, and the root owner is disposed in a `finally` block when iteration ends.
- `escapeHtml(value)` escapes `&`, `<`, `>`, `"`, and `'` for text and attribute values.
- `serializeState(state)` serialises JSON safe for embedding in HTML, escaping `<`, `>`, `&`, and
  U+2028/U+2029; `undefined` becomes `null`.
- `hydrate(component, container, options?)` delegates to the client runtime hook registered by
  `@jobet1995/runtime-dom` (`Symbol.for("tarsier.hydrate")`). `@jobet1995/runtime-dom` must be loaded on
  the client for `hydrate` to work; otherwise it throws.

Types exported by `@jobet1995/server-renderer`: `HydrationHandle`, `HydrationMismatch`,
`HydrationOptions`.

### Hydration semantics

`hydrate` compares the server markup currently inside `container` with a client render and returns a
`HydrationHandle`:

- Mismatches are compared by markup: node/element types, tag names, attribute sets (sorted
  `name="value"` pairs), text content, and child order. Each mismatch has `{ path, expected, actual }`.
- `onMismatch(mismatch)` is called for each detected mismatch.
- By default (`recover` not `true`) hydration fails fast: it disposes the client preview, throws an
  error describing the first mismatch, and leaves the server markup untouched.
- With `{ recover: true }` it reports mismatches and continues, replacing the container contents with
  the client render so the app is interactive.
- The returned handle's `unmount()` disposes the client tree and removes it from the container.

**Current implementation detail:** hydration does not reuse or adopt server DOM nodes yet. After
comparing markup it mounts the client-rendered DOM (replacing the container's children), whether or
not recovery was needed. The DOM nodes in the container after `hydrate` come from the client render.

See the [Runtime DOM API](/api/runtime-dom) and [Server Renderer API](/api/server-renderer) for the
complete export lists and types.
