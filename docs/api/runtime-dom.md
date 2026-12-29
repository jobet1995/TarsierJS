---
title: Runtime DOM API
---

# `@jobet1995/runtime-dom` API

Direct DOM renderer, reactive bindings, attributes, events, and directives for browser
applications. See [Custom renderers](/advanced/custom-renderers) for the renderer contract, SSR, and
hydration semantics.

## Exports

| Export                                                                                      | Kind     | Description                                                                      |
| ------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------- |
| `createRenderer(options?)`                                                                  | function | Creates a `DomRenderer` (`RendererAdapter<Element \| DocumentFragment>`)         |
| `mount(component, container)`                                                               | function | Mounts a component tree and returns an idempotent `RenderHandle`                 |
| `unmount(container)`                                                                        | function | Unmounts whatever tree is mounted in the container                               |
| `insert(parent, child, before?)`                                                            | function | Inserts a node before an anchor (or appends)                                     |
| `createElement(tagName, document?)`, `createTextNode(text, document?)`                      | function | DOM element/text factories (SVG-aware element creation)                          |
| `createFragment(document?)`                                                                 | function | Creates a `DocumentFragment`                                                     |
| `setAttribute(element, name, value)`                                                        | function | Attribute/property-aware setter with boolean handling                            |
| `setProperty(element, name, value)`, `setClass(element, value)`, `setStyle(element, value)` | function | Property/class/style helpers (`class` accepts strings, arrays, or boolean maps)  |
| `addEventListener(target, type, listener, options?)`                                        | function | Adds one listener or an array of listeners; returns a disposer                   |
| `applyShow(element, visible)`                                                               | function | Toggles inline `display` from a reactive source; returns a restore disposer      |
| `applyRef(value, ref)`                                                                      | function | Assigns a callback or `{ current }` ref                                          |
| `createDynamicChild(parent, source, anchor?)`                                               | function | Binds a reactive child source to DOM nodes; returns a disposer                   |
| `createDynamicAttribute(element, name, source)`                                             | function | Binds one attribute (class/style aware) to a reactive source; returns a disposer |

`createRenderer` and `createFragment` accept an optional `Document` when a specific document should
be used. The renderer and directives fall back to the container's `ownerDocument` or global
`document`.

## Types

- `DomRenderer` — `RendererAdapter<DomContainer>`; `DomContainer` is `Element | DocumentFragment`.
- `RendererOptions` — `{ document?: Document }`.
- `DomChild` — `Node | string | number | bigint | boolean | null | undefined`.
- `ClassValue`, `StyleObject`, `StyleValue`, `Ref`, `RefCallback`, `RefObject`.
- `AttributeSource`, `ChildSource`, `VisibilitySource`.
- `DomEventHandler`, `EventListenerValue`.
- Re-exported core types: `RenderHandle`, `RendererAdapter`.

## Usage

```tsx
import { createApp } from '@jobet1995/core';
import { createRenderer } from '@jobet1995/runtime-dom';

const renderer = createRenderer();
const app = createApp(App, { renderer, container: document.getElementById('root')! });
app.mount();
```

Low-level reactive binding example:

```ts
import { createSignal } from '@jobet1995/reactivity';
import { createDynamicAttribute, createDynamicChild, setStyle } from '@jobet1995/runtime-dom';

const [label, setLabel] = createSignal('Hello');
const button = document.createElement('button');
const disposeAttr = createDynamicAttribute(button, 'title', label);
const disposeChild = createDynamicChild(button, label);
setStyle(button, { color: 'tomato', marginTop: 8 });
```

## Semantics

- **Direct DOM, no virtual DOM:** the renderer creates real DOM nodes and reconciles children by
  index, reusing a node when its kind, tag, key, or component type matches. Component outputs are
  reconciled in place; anchors (empty text nodes) mark component and fragment boundaries.
- **Reactivity:** components run inside a reactive effect; changed props/context and signals read
  during render re-run the component. Compiler-generated thunks in `.trs`/`.trx`/`.tsx` attributes
  and children are bound to fine-grained effects so only affected nodes update.
- **Attributes:** `class` and `className` support strings, arrays, and boolean maps; `style` supports
  CSS strings and objects with numeric auto-units (except unitless properties). Event props (`onClick`,
  `onInput`, etc.) accept a handler or array of handlers. `value` is applied as a DOM property.
- **Refs:** callback refs are called with the element; object refs receive `current`. Ref updates call
  the previous ref with `null` and the next ref with the element.
- **`applyShow`:** stores the original inline `display`, toggles `display: none` in place, and
  restores the original value on disposal without recreating the element.
- **Hydration hook:** loading this package registers `Symbol.for('tarsier.hydrate')` on
  `globalThis`, which `@jobet1995/server-renderer`'s `hydrate()` delegates to. Hydration compares
  markup, reports mismatches, and mounts the client tree (it does not adopt server DOM nodes yet).
- **Multiple mounts:** mounting into a container that already has a Tarsier tree unmounts the
  previous tree first. `unmount()` is idempotent.

## See also

- [JSX](/fundamentals/jsx)
- [Custom renderers & SSR](/advanced/custom-renderers)
- [Testing API](/api/testing)
- [Server renderer API](/api/server-renderer)
