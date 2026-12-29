---
title: Guide
---

# Tarsier.js Guide

Tarsier.js is a TypeScript-first **full-stack framework** inspired by the Philippine tarsier: small,
alert, and quick to react. It is designed to cover the whole application stack:

- **Browser UI:** fine-grained reactivity and direct DOM rendering. Instead of diffing a virtual
  DOM tree, each DOM binding is meant to subscribe to the exact state it reads so only affected
  nodes update.
- **Compilation:** JSX and TypeScript transforms built on the TypeScript compiler API, with a Vite
  plugin.
- **Routing:** client-side routing with route matching, guards, history integration, and navigation
  components.
- **Content (CMS):** CMS-like content collections built from Markdown files with frontmatter,
  schemas, and typed queries.
- **Data:** typed clients for REST endpoints and GraphQL APIs with a shared request cache.
- **Tooling:** a project CLI, devtools, and testing utilities.
- **Server:** platform-neutral server-side rendering (string and streaming) with hydration.

Every layer is scaffolded as placeholders today; nothing is implemented yet.

::: warning Not implemented yet
This guide describes the intended project and the current scaffold. No runtime, compiler, router,
content, data, SSR, devtools, or CLI functionality exists yet — in the browser or on the server.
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
| Content (CMS)     | `@tarsier/content`         | 4     | Placeholder throws |
| Data (REST & GQL) | `@tarsier/data`            | 4     | Placeholder throws |

## Development priorities

1. **Phase 1 — Foundation:** `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`
2. **Phase 2 — Compilation:** `@tarsier/compiler`
3. **Phase 3 — Developer experience:** `@tarsier/testing`, `@tarsier/router`, `@tarsier/cli`,
   `@tarsier/devtools`
4. **Phase 4 — Server rendering, content, and data:** `@tarsier/server-renderer`,
   `@tarsier/content`, `@tarsier/data`

## Where to go next

- [Installation](/guide/installation)
- [Quick start](/guide/quick-start)
- [Project structure](/guide/project-structure)
