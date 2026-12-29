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
- **Forms & i18n:** typed form state with validation, and reactive message catalogs with
  interpolation.
- **Head & SEO:** document head descriptor management with server-side rendering support.
- **Server API:** platform-neutral REST routes, GraphQL endpoint handling, and middleware.
- **Ecosystem modules:** authentication, global stores, realtime, typed config, headless UI
  primitives, motion, images, PWA, host adapters, and a language-server foundation.
- **Tooling:** a project CLI, devtools, and testing utilities.
- **Server:** platform-neutral server-side rendering (string and streaming) with hydration.

Every layer is scaffolded as placeholders today; nothing is implemented yet.

::: warning Not implemented yet
This guide describes the intended project and the current scaffold. No runtime, compiler, router,
content, data, forms, i18n, head, server, auth, store, realtime, config, UI, motion, image, PWA,
adapters, language server, SSR, devtools, or CLI functionality exists yet — in the browser or on
the server.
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
| Forms             | `@tarsier/forms`           | 5     | Placeholder throws |
| i18n              | `@tarsier/i18n`            | 5     | Placeholder throws |
| Head & SEO        | `@tarsier/head`            | 5     | Placeholder throws |
| Server API routes | `@tarsier/server`          | 5     | Placeholder throws |
| Auth              | `@tarsier/auth`            | 5     | Placeholder throws |
| Store             | `@tarsier/store`           | 5     | Placeholder throws |
| Realtime          | `@tarsier/realtime`        | 5     | Placeholder throws |
| Config            | `@tarsier/config`          | 5     | Placeholder throws |
| UI primitives     | `@tarsier/ui`              | 6     | Placeholder throws |
| Motion            | `@tarsier/motion`          | 6     | Placeholder throws |
| Image             | `@tarsier/image`           | 6     | Placeholder throws |
| PWA               | `@tarsier/pwa`             | 6     | Placeholder throws |
| Host adapters     | `@tarsier/adapters`        | 6     | Placeholder throws |
| Language server   | `@tarsier/language-server` | 6     | Placeholder throws |

## Development priorities

1. **Phase 1 — Foundation:** `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`
2. **Phase 2 — Compilation:** `@tarsier/compiler`
3. **Phase 3 — Developer experience:** `@tarsier/testing`, `@tarsier/router`, `@tarsier/cli`,
   `@tarsier/devtools`
4. **Phase 4 — Server rendering, content, and data:** `@tarsier/server-renderer`,
   `@tarsier/content`, `@tarsier/data`
5. **Phase 5 — Application features:** `@tarsier/forms`, `@tarsier/i18n`, `@tarsier/head`,
   `@tarsier/server`, `@tarsier/auth`, `@tarsier/store`, `@tarsier/realtime`, `@tarsier/config`
6. **Phase 6 — Ecosystem & platform:** `@tarsier/ui`, `@tarsier/motion`, `@tarsier/image`,
   `@tarsier/pwa`, `@tarsier/adapters`, `@tarsier/language-server`

## Where to go next

- [Installation](/guide/installation)
- [Quick start](/guide/quick-start)
- [Project structure](/guide/project-structure)
