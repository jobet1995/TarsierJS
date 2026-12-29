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

| Area                  | Package                      | Status      |
| --------------------- | ---------------------------- | ----------- |
| Reactivity            | `@tarsierjs/reactivity`      | Implemented |
| Core APIs and JSX     | `@tarsierjs/core`            | Implemented |
| Browser renderer      | `@tarsierjs/runtime-dom`     | Implemented |
| Compiler              | `@tarsierjs/compiler`        | Implemented |
| Testing utilities     | `@tarsierjs/testing`         | Implemented |
| Router                | `@tarsierjs/router`          | Implemented |
| CLI                   | `@tarsierjs/cli`             | Implemented |
| Devtools              | `@tarsierjs/devtools`        | Implemented |
| Server renderer       | `@tarsierjs/server-renderer` | Implemented |
| Content (CMS)         | `@tarsierjs/content`         | Implemented |
| Data (REST & GraphQL) | `@tarsierjs/data`            | Implemented |
| Forms                 | `@tarsierjs/forms`           | Implemented |
| i18n                  | `@tarsierjs/i18n`            | Implemented |
| Head & SEO            | `@tarsierjs/head`            | Implemented |
| Server API routes     | `@tarsierjs/server`          | Implemented |
| Auth                  | `@tarsierjs/auth`            | Implemented |
| Store                 | `@tarsierjs/store`           | Implemented |
| Realtime              | `@tarsierjs/realtime`        | Implemented |
| Config                | `@tarsierjs/config`          | Implemented |
| UI primitives         | `@tarsierjs/ui`              | Implemented |
| Motion                | `@tarsierjs/motion`          | Implemented |
| Image                 | `@tarsierjs/image`           | Implemented |
| PWA                   | `@tarsierjs/pwa`             | Implemented |
| Host adapters         | `@tarsierjs/adapters`        | Implemented |
| Language server       | `@tarsierjs/language-server` | Implemented |

## Package layers

- **Foundation:** `@tarsierjs/reactivity`, `@tarsierjs/core`, `@tarsierjs/runtime-dom`
- **Compilation:** `@tarsierjs/compiler`
- **Developer experience:** `@tarsierjs/testing`, `@tarsierjs/router`, `@tarsierjs/cli`,
  `@tarsierjs/devtools`
- **Server, content & data:** `@tarsierjs/server-renderer`, `@tarsierjs/content`, `@tarsierjs/data`
- **Application features:** `@tarsierjs/forms`, `@tarsierjs/i18n`, `@tarsierjs/head`, `@tarsierjs/server`,
  `@tarsierjs/auth`, `@tarsierjs/store`, `@tarsierjs/realtime`, `@tarsierjs/config`
- **Ecosystem & platform:** `@tarsierjs/ui`, `@tarsierjs/motion`, `@tarsierjs/image`, `@tarsierjs/pwa`,
  `@tarsierjs/adapters`, `@tarsierjs/language-server`

## Where to go next

- [Installation](/guide/installation)
- [Quick start](/guide/quick-start)
- [CLI & project commands](/guide/cli)
- [File types](/guide/file-types)
- [Project structure](/guide/project-structure)
- [Capability map](/guide/capabilities)
- [Testing](/guide/testing)
