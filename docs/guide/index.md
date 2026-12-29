---
title: Guide
---

# Tarsier.js Guide

Tarsier.js is a TypeScript-first JavaScript UI framework inspired by the Philippine tarsier: small,
alert, and quick to react. Its design centres on fine-grained reactivity and direct DOM rendering.
Instead of diffing a virtual DOM tree, Tarsier.js is intended to subscribe to the exact state read
by each DOM binding and update only the affected nodes.

::: warning Not implemented yet
This guide describes the intended project and the current scaffold. No runtime, compiler, router,
SSR, devtools, or CLI functionality exists yet.
:::

## Project status

| Area              | Package                    | Phase | Status             |
| ----------------- | -------------------------- | ----- | ------------------ |
| Reactivity        | `@tarsier/reactivity`      | 1     | Placeholder throws |
| Core APIs and JSX | `@tarsier/core`            | 1     | Placeholder throws |
| Browser renderer  | `@tarsier/runtime-dom`     | 1     | Placeholder throws |
| Compiler          | `@tarsier/compiler`        | 2     | Placeholder throws |
| Testing utilities | `@tarsier/testing`         | 3     | Placeholder throws |
| Router            | `@tarsier/router`          | 3     | Placeholder throws |
| CLI               | `@tarsier/cli`             | 3     | Placeholder binary |
| Devtools          | `@tarsier/devtools`        | 3     | Placeholder throws |
| Server renderer   | `@tarsier/server-renderer` | 4     | Placeholder throws |

## Development priorities

1. **Phase 1 — Foundation:** `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`
2. **Phase 2 — Compilation:** `@tarsier/compiler`
3. **Phase 3 — Developer experience:** `@tarsier/testing`, `@tarsier/router`, `@tarsier/cli`,
   `@tarsier/devtools`
4. **Phase 4 — Server rendering:** `@tarsier/server-renderer`

## Where to go next

- [Installation](/guide/installation)
- [Quick start](/guide/quick-start)
- [Project structure](/guide/project-structure)
