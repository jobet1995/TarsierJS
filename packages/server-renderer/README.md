# @tarsierjs/server-renderer

> Platform-neutral server-side rendering, HTML escaping, state serialization, and hydration for
> Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export           | Description                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `renderToString` | Renders a component tree to an HTML string                                                |
| `renderToStream` | Renders a component tree as an `AsyncIterable<string>` of HTML chunks                     |
| `escapeHtml`     | Escapes `&`, `<`, `>`, `"`, and `'` for HTML text/attributes                              |
| `serializeState` | Serializes JSON state safely for embedding in HTML (`<`, `>`, `&`, U+2028/U+2029 escaped) |
| `hydrate`        | Validates server markup against the client render and mounts/unmounts the client tree     |

Types: `HydrationMismatch`, `HydrationOptions` (`recover?`, `onMismatch?`), `HydrationHandle`.

## Usage

```tsx
import { renderToString, serializeState } from '@tarsierjs/server-renderer';
import { App } from './app.trx';

const html = renderToString(App);
const page = `<!doctype html><html><body><div id="root">${html}</div>
<script>window.__STATE__ = ${serializeState({ count: 1 })}</script></body></html>`;
```

Streaming:

```ts
import { renderToStream } from '@tarsierjs/server-renderer';

for await (const chunk of renderToStream(App)) {
  response.write(chunk);
}
```

Hydration in the browser:

```ts
import { hydrate } from '@tarsierjs/server-renderer';

const handle = hydrate(App, document.getElementById('root')!, {
  onMismatch: (mismatch) => console.warn(mismatch.path, mismatch.expected, mismatch.actual),
});
```

## Hydration semantics

- The package itself never imports DOM libraries and is type-checked without the `DOM` lib.
- `hydrate` delegates to the DOM renderer through the global hook `Symbol.for('tarsier.hydrate')`
  registered by `@tarsierjs/runtime-dom`.
- Server markup and client output are compared while ignoring empty text anchors. By default the
  first mismatch is reported to `onMismatch` and throws. With `recover: true`, mismatches are
  reported and a fresh client tree is mounted.
- Hydration currently replaces the server DOM with the client-rendered tree after comparison; it
  does not reuse existing server DOM nodes in place yet.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/core`
