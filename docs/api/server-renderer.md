---
title: Server Renderer API
---

# `@jobet1995/server-renderer` API

Platform-neutral server-side rendering, HTML escaping, state serialization, and hydration. The
package depends only on `@jobet1995/core` and is type-checked without the `DOM` library.

## Exports

| Export                                    | Kind     | Description                                                            |
| ----------------------------------------- | -------- | ---------------------------------------------------------------------- |
| `renderToString(component)`               | function | Renders a component tree to an HTML string                             |
| `renderToStream(component)`               | function | Returns an `AsyncIterable<string>` of lazy HTML chunks                 |
| `escapeHtml(value)`                       | function | Escapes `&`, `<`, `>`, `"`, and `'`                                    |
| `serializeState(state)`                   | function | Serializes JSON safe for embedding in HTML; `undefined` becomes `null` |
| `hydrate(component, container, options?)` | function | Delegates to the client hydration hook and returns a `HydrationHandle` |

## Types

- `HydrationHandle` — `{ unmount(): void }`.
- `HydrationMismatch` — `{ path: string; expected: string; actual: string }`.
- `HydrationOptions` — `{ recover?: boolean; onMismatch?: (mismatch: HydrationMismatch) => void }`.

## Usage

```tsx
import { renderToString, serializeState } from '@jobet1995/server-renderer';

const html = renderToString(App);
const page = `<!doctype html><html><body><div id="root">${html}</div>
<script>window.__STATE__ = ${serializeState({ count: 1 })}</script></body></html>`;
```

```ts
import { renderToStream } from '@jobet1995/server-renderer';

for await (const chunk of renderToStream(App)) {
  response.write(chunk);
}
```

Client hydration (after `@jobet1995/runtime-dom` is loaded):

```ts
import { hydrate } from '@jobet1995/server-renderer';

const handle = hydrate(App, document.getElementById('root')!, {
  onMismatch: (mismatch) => console.warn(mismatch.path, mismatch.expected, mismatch.actual),
});
```

## Semantics

- `renderToString` creates an ownership root, renders, and disposes the root before returning
  (`onCleanup` runs; `onMount` does not).
- `renderToStream` yields chunks lazily as an async iterable; component errors propagate while
  iterating, and the root owner is disposed in a `finally` block when iteration ends.
- `escapeHtml` escapes the five HTML-sensitive characters. `serializeState` escapes `<`, `>`, `&`,
  U+2028, and U+2029 so JSON can be embedded in a script; `JSON.stringify` returning `undefined`
  becomes `null`.
- `hydrate` requires `@jobet1995/runtime-dom` to have registered the global hydration hook
  (`Symbol.for('tarsier.hydrate')`); otherwise it throws. It compares the existing container markup
  with a client preview render, reports mismatches via `onMismatch`, and fails fast (throwing on the
  first mismatch) unless `recover: true`. Either way, after comparison it replaces the container
  contents with the client-rendered DOM and returns an `unmount()` handle. Server DOM nodes are not
  adopted in place yet.
- `renderToString` and `renderToStream` support fragments, intrinsic HTML/SVG elements, components,
  context providers, refs/event handlers skipped during serialization, and clean up component
  ownership roots.

## See also

- [Custom renderers & SSR](/advanced/custom-renderers)
- [Runtime DOM API](/api/runtime-dom)
- [Server API](/api/server)
