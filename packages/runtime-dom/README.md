# @jobet1995/runtime-dom

> Direct DOM renderer, reactive bindings, attributes, events, and directives for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                                                | Description                                                          |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| `createRenderer`                                      | Creates a DOM `RendererAdapter` (accepts an optional `{ document }`) |
| `mount`, `unmount`, `insert`                          | Low-level mount/unmount/insert helpers over DOM nodes                |
| `createElement`, `createTextNode`, `createFragment`   | DOM node factories                                                   |
| `setAttribute`, `setProperty`, `setClass`, `setStyle` | Attribute/property/class/style setters                               |
| `addEventListener`                                    | Event listener helper with cleanup                                   |
| `applyShow`, `applyRef`                               | `show` directive and `ref` support                                   |
| `createDynamicChild`, `createDynamicAttribute`        | Fine-grained reactive child and attribute bindings                   |

The renderer is anchor-based (empty text anchors mark component and fragment boundaries), supports
component re-rendering, context providers, refs, events, directives, array fragments, and
compiler-emitted dynamic thunks. It registers the hydration hook used by
`@jobet1995/server-renderer`'s `hydrate()` through `Symbol.for('tarsier.hydrate')`.

## Usage

```tsx
import { createApp } from '@jobet1995/core';
import { createRenderer } from '@jobet1995/runtime-dom';

createApp(App, { renderer: createRenderer(), container: document.getElementById('root')! }).mount();
```

With `@jobet1995/compiler/vite`, dynamic intrinsic attributes and children in `.trs`, `.trx`, and
`.tsx` files are wrapped in reactive thunks so signal writes patch only the affected DOM nodes.
Without the compiler, the renderer still works through component re-renders. Components rendered
inside a `<Context.Provider>` re-render through the provider value accessor.

Directives: `show` toggles visibility via `applyShow`; `ref` assigns the DOM element to a callback
or `{ current }` object.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/core`
- `@jobet1995/reactivity`
