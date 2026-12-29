---
title: Quick start
---

# Quick start

::: warning No runnable quick start yet
Tarsier.js is a full-stack framework, but no layer can run yet. `createApp()` in `@tarsier/core`,
`createRenderer()` in `@tarsier/runtime-dom`, and the JSX factories in `@tarsier/core/jsx-runtime`
all throw "not implemented" errors, and every other package (router, content, data, forms, i18n,
head, server, auth, store, realtime, config, UI, motion, image, PWA, adapters, language server, and
CLI) does the same. The examples in `examples/` are placeholders and fail at startup by design.
:::

## What exists today

- A strict TypeScript monorepo with twenty-five ESM packages and project references.
- Tarsier file types for framework files — `.trs` components, `.trx` modules, `.trm` Markdown
  content, and `.trc` config — plus a declarative VS Code extension with icons and grammars for all
  four. See [File types](/guide/file-types).
- An automatic JSX runtime surface (`jsxImportSource: "@tarsier/core"`) with typed intrinsic
  elements. The factories are placeholders.
- Placeholder APIs across the complete stack: reactivity, routing, CMS-like Markdown content and
  search, REST and GraphQL data, API routes, forms, i18n, document head management, auth, stores,
  realtime, config, UI primitives, motion, images, PWA, host adapters, language server, SSR,
  testing, devtools, and the CLI. See the [Capability map](/guide/capabilities).

## Planned workflow

The intended bootstrap composes `@tarsier/core` with the browser adapter from
`@tarsier/runtime-dom`. The snippet below mirrors the placeholder `src/main.trx` files in the
examples and **currently throws** when executed:

```tsx
// Planned composition — not functional yet.
import { createApp } from '@tarsier/core';
import { createRenderer } from '@tarsier/runtime-dom';
import { App } from './app.trx';

const container = document.getElementById('root');
if (container !== null) {
  createApp(App, { renderer: createRenderer(), container }).mount();
}
```

## TODO

- [ ] Implement `@tarsier/reactivity`, `@tarsier/core`, and `@tarsier/runtime-dom` (Phase 1).
- [ ] Replace this page with a runnable counter walkthrough.
- [ ] Verify the walkthrough in CI against a built example.
