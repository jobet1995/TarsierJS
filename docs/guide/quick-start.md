---
title: Quick start
---

# Quick start

Tarsier.js is implemented and the workspace examples are runnable locally. Packages are still
version `0.1.0` and are not yet published to npm, so the fastest way to try the framework is to run
one of the bundled examples.

## Start the project

From the repository root, install dependencies once and start the project with a single command:

```sh
# From the repository root (npm is the repository's development package manager)
npm install
npm start
```

`npm start` runs `prestart` (which builds all workspace packages), generates a fresh default
project in `default-app/` — complete folder structure (`public/`, `src/components/`,
`src/routes/`) and default starter files from the `basic` template — then starts it with Vite. Open
the URL Vite prints in a browser. `default-app/` is recreated on every run; pass Vite flags after
`--`, for example `npm start -- --port 3000`. Set the `TARSIER_TEMPLATE` environment variable to
`minimal` or `router` to generate another built-in template.

For a persistent project, use the unified CLI command `tarsier start <project>` (from a built
checkout: `node packages/cli/dist/cli.js start my-app`). It generates the folder structure and
default template if `my-app/` is missing or empty, then starts Vite; existing projects are started
without overwriting files. `tarsier create my-app` scaffolds without starting, and `npm start` in a
generated project runs `tarsier start .`.

Other runnable examples:

- `examples/todo` — reactive list with local components and scoped styles
- `examples/forms` — typed form state, validation, and submission
- `examples/context` — context provider with a reactive theme accessor
- `examples/dashboard` — signals, memos, batching, and metric cards
- `examples/routing` — client-side routing with `<Link>` and `<RouterView>`
- `examples/cms` — `.trm` content collections, Markdown compilation, and search

Once packages are built, start any other example from the root with
`npm start --workspace @tarsier-examples/<name>`, or run `npm start` (alias for `npm run dev`)
inside an example directory. Each example also supports `npm run build` (production bundle via
Vite) and `npm run preview`.

## Minimal application

A Tarsier.js browser app composes `@jobet1995/core` with the browser renderer from
`@jobet1995/runtime-dom`, and uses `@jobet1995/compiler/vite` to compile `.trs`, `.trx`, and `.tsx`
files.

`src/components/Counter.trs`:

```tsx
import { createSignal } from '@jobet1995/reactivity';

export default function Counter() {
  const [count, setCount] = createSignal(0);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      Count: {count()}
    </button>
  );
}

@style
button {
  padding: 0.5rem 0.9rem;
  border-radius: 0.5rem;
  font-weight: 600;
}
```

`src/main.trx`:

```tsx
import { createApp } from '@jobet1995/core';
import { createRenderer } from '@jobet1995/runtime-dom';
import Counter from './components/Counter.trs';

const container = document.getElementById('root');
if (container !== null) {
  createApp(Counter, { renderer: createRenderer(), container }).mount();
}
```

`vite.config.ts`:

```ts
import { tarsierCompilerPlugin } from '@jobet1995/compiler/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tarsierCompilerPlugin()],
});
```

The shared TypeScript configuration uses the automatic JSX runtime with
`"jsx": "react-jsx"` and `"jsxImportSource": "@jobet1995/core"`.

## What happens in a component

- `createSignal` returns a `[read, write]` pair. The component renders once; the compiler wraps
  dynamic expressions such as `{count()}` in fine-grained bindings that update only the affected
  DOM node.
- Event handlers (`onClick`, `onInput`, `onSubmit`, …) are attached directly to DOM elements.
- A `.trs` `@style` section is scoped by default using `data-tarsier-scope`; `@style global` emits
  global CSS.
- `onMount` runs after the first DOM insertion and `onCleanup` runs before re-renders and on
  unmount. Component-local cleanup is owned by the reactive root.

## Next steps

- [CLI & project commands](/guide/cli)
- [File types](/guide/file-types)
- [Single-file components](/fundamentals/single-file-components)
- [Signals](/reactivity/signals), [effects](/reactivity/effects), [memos](/reactivity/memos), and
  [batching](/reactivity/batching)
- [Context](/advanced/context)
- [Routing](/api/router), [Content & CMS](/advanced/content), and [Data](/advanced/data)
- [Capability map](/guide/capabilities)
