---
title: Guide
---

# Tarsier.js Guide

Tarsier.js is a TypeScript-first **full-stack framework** inspired by the Philippine tarsier: small,
alert, and quick to react. It covers the whole application stack:

- **Browser UI:** fine-grained reactivity and direct DOM rendering. Bindings subscribe to the exact
  signals they read and update only the affected nodes, without a virtual DOM.
- **Compilation:** JSX and TypeScript transforms built on the TypeScript compiler API, reactive
  JSX bindings for `.trs`/`.trx`/`.tsx`, and a Vite plugin.
- **Routing:** client-side routing with route matching, guards, history integration, and navigation
  components.
- **Content (CMS):** CMS-like content collections built from `.trm`/Markdown files with frontmatter,
  schemas, typed queries, Markdown compilation, and a search index.
- **Data:** typed clients for REST endpoints and GraphQL APIs with a shared request cache.
- **Forms & i18n:** typed form state with sync/async validation, and reactive message catalogs with
  interpolation.
- **Head & SEO:** document head descriptor management with server-side rendering support.
- **Server API:** platform-neutral REST routes, GraphQL endpoint handling, middleware, and Node/Fetch
  host adapters.
- **Ecosystem modules:** authentication, global stores, realtime, typed config, headless UI
  primitives, motion, images, PWA, host adapters, and a language-server foundation.
- **Tooling:** a project CLI, devtools, testing utilities, and a declarative VS Code extension.
- **Server:** platform-neutral server-side rendering (string and streaming) with hydration.

## Project status

All six phases are implemented and covered by automated tests. Packages remain `0.0.0` and are not
yet published to npm.

| Area                  | Package                    | Phase | Status      |
| --------------------- | -------------------------- | ----- | ----------- |
| Reactivity            | `@tarsier/reactivity`      | 1     | Implemented |
| Core APIs and JSX     | `@tarsier/core`            | 1     | Implemented |
| Browser renderer      | `@tarsier/runtime-dom`     | 1     | Implemented |
| Compiler              | `@tarsier/compiler`        | 2     | Implemented |
| Testing utilities     | `@tarsier/testing`         | 3     | Implemented |
| Router                | `@tarsier/router`          | 3     | Implemented |
| CLI                   | `@tarsier/cli`             | 3     | Implemented |
| Devtools              | `@tarsier/devtools`        | 3     | Implemented |
| Server renderer       | `@tarsier/server-renderer` | 4     | Implemented |
| Content (CMS)         | `@tarsier/content`         | 4     | Implemented |
| Data (REST & GraphQL) | `@tarsier/data`            | 4     | Implemented |
| Forms                 | `@tarsier/forms`           | 5     | Implemented |
| i18n                  | `@tarsier/i18n`            | 5     | Implemented |
| Head & SEO            | `@tarsier/head`            | 5     | Implemented |
| Server API routes     | `@tarsier/server`          | 5     | Implemented |
| Auth                  | `@tarsier/auth`            | 5     | Implemented |
| Store                 | `@tarsier/store`           | 5     | Implemented |
| Realtime              | `@tarsier/realtime`        | 5     | Implemented |
| Config                | `@tarsier/config`          | 5     | Implemented |
| UI primitives         | `@tarsier/ui`              | 6     | Implemented |
| Motion                | `@tarsier/motion`          | 6     | Implemented |
| Image                 | `@tarsier/image`           | 6     | Implemented |
| PWA                   | `@tarsier/pwa`             | 6     | Implemented |
| Host adapters         | `@tarsier/adapters`        | 6     | Implemented |
| Language server       | `@tarsier/language-server` | 6     | Implemented |

## Phase overview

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
- [File types](/guide/file-types)
- [Project structure](/guide/project-structure)
- [Capability map](/guide/capabilities)
- [Testing](/guide/testing)
