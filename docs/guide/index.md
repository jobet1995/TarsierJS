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
| Reactivity            | `@jobet1995/reactivity`      | Implemented |
| Core APIs and JSX     | `@jobet1995/core`            | Implemented |
| Browser renderer      | `@jobet1995/runtime-dom`     | Implemented |
| Compiler              | `@jobet1995/compiler`        | Implemented |
| Testing utilities     | `@jobet1995/testing`         | Implemented |
| Router                | `@jobet1995/router`          | Implemented |
| CLI                   | `@jobet1995/cli`             | Implemented |
| Devtools              | `@jobet1995/devtools`        | Implemented |
| Server renderer       | `@jobet1995/server-renderer` | Implemented |
| Content (CMS)         | `@jobet1995/content`         | Implemented |
| Data (REST & GraphQL) | `@jobet1995/data`            | Implemented |
| Forms                 | `@jobet1995/forms`           | Implemented |
| i18n                  | `@jobet1995/i18n`            | Implemented |
| Head & SEO            | `@jobet1995/head`            | Implemented |
| Server API routes     | `@jobet1995/server`          | Implemented |
| Auth                  | `@jobet1995/auth`            | Implemented |
| Store                 | `@jobet1995/store`           | Implemented |
| Realtime              | `@jobet1995/realtime`        | Implemented |
| Config                | `@jobet1995/config`          | Implemented |
| UI primitives         | `@jobet1995/ui`              | Implemented |
| Motion                | `@jobet1995/motion`          | Implemented |
| Image                 | `@jobet1995/image`           | Implemented |
| PWA                   | `@jobet1995/pwa`             | Implemented |
| Host adapters         | `@jobet1995/adapters`        | Implemented |
| Language server       | `@jobet1995/language-server` | Implemented |

## Package layers

- **Foundation:** `@jobet1995/reactivity`, `@jobet1995/core`, `@jobet1995/runtime-dom`
- **Compilation:** `@jobet1995/compiler`
- **Developer experience:** `@jobet1995/testing`, `@jobet1995/router`, `@jobet1995/cli`,
  `@jobet1995/devtools`
- **Server, content & data:** `@jobet1995/server-renderer`, `@jobet1995/content`, `@jobet1995/data`
- **Application features:** `@jobet1995/forms`, `@jobet1995/i18n`, `@jobet1995/head`, `@jobet1995/server`,
  `@jobet1995/auth`, `@jobet1995/store`, `@jobet1995/realtime`, `@jobet1995/config`
- **Ecosystem & platform:** `@jobet1995/ui`, `@jobet1995/motion`, `@jobet1995/image`, `@jobet1995/pwa`,
  `@jobet1995/adapters`, `@jobet1995/language-server`

## Where to go next

- [Installation](/guide/installation)
- [Quick start](/guide/quick-start)
- [CLI & project commands](/guide/cli)
- [File types](/guide/file-types)
- [Project structure](/guide/project-structure)
- [Capability map](/guide/capabilities)
- [Testing](/guide/testing)
