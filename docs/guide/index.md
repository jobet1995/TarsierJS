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

All 25 packages are implemented and covered by automated tests. Packages remain `0.1.0` and are not
yet published to npm.

| Area                  | Package                    | Status      |
| --------------------- | -------------------------- | ----------- |
| Reactivity            | `@tarsier/reactivity`      | Implemented |
| Core APIs and JSX     | `@tarsier/core`            | Implemented |
| Browser renderer      | `@tarsier/runtime-dom`     | Implemented |
| Compiler              | `@tarsier/compiler`        | Implemented |
| Testing utilities     | `@tarsier/testing`         | Implemented |
| Router                | `@tarsier/router`          | Implemented |
| CLI                   | `@tarsier/cli`             | Implemented |
| Devtools              | `@tarsier/devtools`        | Implemented |
| Server renderer       | `@tarsier/server-renderer` | Implemented |
| Content (CMS)         | `@tarsier/content`         | Implemented |
| Data (REST & GraphQL) | `@tarsier/data`            | Implemented |
| Forms                 | `@tarsier/forms`           | Implemented |
| i18n                  | `@tarsier/i18n`            | Implemented |
| Head & SEO            | `@tarsier/head`            | Implemented |
| Server API routes     | `@tarsier/server`          | Implemented |
| Auth                  | `@tarsier/auth`            | Implemented |
| Store                 | `@tarsier/store`           | Implemented |
| Realtime              | `@tarsier/realtime`        | Implemented |
| Config                | `@tarsier/config`          | Implemented |
| UI primitives         | `@tarsier/ui`              | Implemented |
| Motion                | `@tarsier/motion`          | Implemented |
| Image                 | `@tarsier/image`           | Implemented |
| PWA                   | `@tarsier/pwa`             | Implemented |
| Host adapters         | `@tarsier/adapters`        | Implemented |
| Language server       | `@tarsier/language-server` | Implemented |

## Package layers

- **Foundation:** `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`
- **Compilation:** `@tarsier/compiler`
- **Developer experience:** `@tarsier/testing`, `@tarsier/router`, `@tarsier/cli`,
  `@tarsier/devtools`
- **Server, content & data:** `@tarsier/server-renderer`, `@tarsier/content`, `@tarsier/data`
- **Application features:** `@tarsier/forms`, `@tarsier/i18n`, `@tarsier/head`, `@tarsier/server`,
  `@tarsier/auth`, `@tarsier/store`, `@tarsier/realtime`, `@tarsier/config`
- **Ecosystem & platform:** `@tarsier/ui`, `@tarsier/motion`, `@tarsier/image`, `@tarsier/pwa`,
  `@tarsier/adapters`, `@tarsier/language-server`

## Where to go next

- [Installation](/guide/installation)
- [Quick start](/guide/quick-start)
- [CLI & project commands](/guide/cli)
- [File types](/guide/file-types)
- [Project structure](/guide/project-structure)
- [Capability map](/guide/capabilities)
- [Testing](/guide/testing)
