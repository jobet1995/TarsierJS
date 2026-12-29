---
layout: home
hero:
  name: Tarsier.js
  text: See changes. React instantly.
  tagline:
    A TypeScript-first full-stack framework built around fine-grained reactivity and direct DOM
    rendering, from browser UI to server rendering.
  actions:
    - theme: brand
      text: Getting started
      link: /guide/
    - theme: alt
      text: Project status
      link: /guide/#project-status
features:
  - title: Fine-grained reactivity
    details: Signals, effects, and memos are designed to track dependencies precisely. Planned for Phase 1.
  - title: Direct DOM rendering
    details:
      A renderer that is meant to update only the DOM nodes affected by state changes, without a
      virtual DOM. Planned for Phase 1.
  - title: Full-stack by design
    details:
      One framework for browser UI, JSX compilation, routing, CMS-like Markdown content, REST and
      GraphQL data and API routes, forms, i18n, head management, auth, stores, realtime,
      headless UI, motion, images, PWA, devtools, testing, and server-side rendering with
      hydration. Planned across Phases 1–6.
  - title: Markdown CMS collections
    details: >-
      Content is organised like a CMS: typed collections of `.trm` Markdown files with frontmatter,
      compiled into pages. Planned for Phase 4.
  - title: REST & GraphQL data
    details: >-
      Typed clients for REST endpoints and GraphQL APIs, with a shared request cache for server
      rendering and hydration. Planned for Phase 4.
  - title: Forms, i18n & head
    details: >-
      Typed form state and validation, reactive message catalogs, and SSR-ready document head
      management. Planned for Phase 5.
  - title: REST & GraphQL API routes
    details: >-
      Platform-neutral server runtime with REST routes, GraphQL endpoint handling, and middleware.
      Planned for Phase 5.
  - title: Ecosystem modules
    details: >-
      Optional modules for authentication, stores, realtime, config, headless UI, motion, images,
      PWA, host adapters, and editor tooling. Planned for Phases 5–6.
  - title: TypeScript-first
    details: >-
      Strict TypeScript, ESM packages, a scoped automatic JSX runtime with typed HTML and SVG
      intrinsic elements, and code-first `.trs` single-file components with one optional
      `@style` section.
  - title: Own file types
    details: >-
      `.trs` components, `.trx` app modules, `.trm` Markdown content, and `.trc` config use Tarsier
      extensions while keeping TypeScript/TSX and Markdown syntax inside. The VS Code extension
      ships icons and grammars for all four; compiler, loader, and CLI support is planned.
---

::: warning Project status: scaffolding
Tarsier.js is in its initial scaffolding phase. The packages, configuration, documentation,
examples, and tests are in place for the whole stack, but **no framework functionality is
implemented yet** — in the browser, on the server, or in the tooling. Runtime exports currently
throw "not implemented" errors.
:::
