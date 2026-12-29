---
title: Quick start
---

# Quick start

::: warning No runnable quick start yet
Tarsier.js is a full-stack framework, but no layer can run yet. `createApp()` in `@tarsier/core`,
`createRenderer()` in `@tarsier/runtime-dom`, and the JSX factories in `@tarsier/core/jsx-runtime`
all throw "not implemented" errors, and the router, content, data, server renderer, and CLI
packages do the same. The examples in `examples/` are placeholders and fail at startup by design.
:::

## What exists today

- A strict TypeScript monorepo with eleven ESM packages and project references.
- An automatic JSX runtime surface (`jsxImportSource: "@tarsier/core"`) with typed intrinsic
  elements. The factories are placeholders.
- Placeholder APIs for reactivity, routing, CMS-like Markdown content, REST and GraphQL data, SSR,
  testing, devtools, and the CLI.

## Planned workflow

The intended bootstrap composes `@tarsier/core` with the browser adapter from
`@tarsier/runtime-dom`. The snippet below mirrors the placeholder `src/main.tsx` files in the
examples and **currently throws** when executed:

```tsx
// Planned composition — not functional yet.
import { createApp } from '@tarsier/core';
import { createRenderer } from '@tarsier/runtime-dom';
import { App } from './app';

const container = document.getElementById('root');
if (container !== null) {
  createApp(App, { renderer: createRenderer(), container }).mount();
}
```

## TODO

- [ ] Implement `@tarsier/reactivity`, `@tarsier/core`, and `@tarsier/runtime-dom` (Phase 1).
- [ ] Replace this page with a runnable counter walkthrough.
- [ ] Verify the walkthrough in CI against a built example.
