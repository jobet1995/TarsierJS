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
      link: /guide/quick-start
    - theme: alt
      text: Capability map
      link: /guide/capabilities
features:
  - title: Fine-grained reactivity
    details: Signals, effects, and memos track dependencies precisely, with batching, ownership, and deterministic cleanup.
  - title: Direct DOM rendering
    details:
      The renderer updates only the DOM nodes affected by state changes, without a virtual DOM.
      Compiler-emitted dynamic bindings keep component state local and updates targeted.
  - title: Full-stack by design
    details:
      One framework for browser UI, JSX compilation, routing, CMS-like Markdown content, REST and
      GraphQL data and API routes, forms, i18n, head management, auth, stores, realtime,
      headless UI, motion, images, PWA, devtools, testing, and server-side rendering with
      hydration.
  - title: Markdown CMS collections
    details: >-
      Content is organised like a CMS: typed collections of `.trm` Markdown files with frontmatter,
      compiled into HTML with heading metadata and a full-text search index.
  - title: REST & GraphQL data
    details: >-
      Typed clients for REST endpoints and GraphQL APIs, with a shared request cache for server
      rendering and hydration.
  - title: Forms, i18n & head
    details: >-
      Typed form state and validation, reactive message catalogs, and SSR-ready document head
      management.
  - title: REST & GraphQL API routes
    details: >-
      Platform-neutral server runtime with REST routes, GraphQL endpoint handling, and middleware,
      plus Node and Fetch host adapters.
  - title: Ecosystem modules
    details: >-
      Optional modules for authentication, stores, realtime, config, headless UI, motion, images,
      PWA, host adapters, and editor tooling.
  - title: One-command start
    details: >-
      Run `tarsier start <project>` to generate the complete folder structure and default template
      when needed, then launch Vite. `npm start` does the same for a fresh default app in the
      repository.
  - title: TypeScript-first
    details: >-
      Strict TypeScript, ESM packages, a scoped automatic JSX runtime with typed HTML and SVG
      intrinsic elements, and code-first `.trs` single-file components with one optional
      `@style` section.
  - title: Own file types
    details: >-
      `.trs` components, `.trx` app modules, `.trm` Markdown content, and `.trc` config use Tarsier
      extensions while keeping TypeScript/TSX and Markdown syntax inside. The compiler, Vite plugin,
      content loader, CLI, and VS Code extension support them.
---

::: tip Project status
All 25 Tarsier.js packages are implemented: reactivity, core, runtime-dom, compiler, routing,
testing, devtools, CLI, SSR and hydration, content, data, forms, i18n, head, server, auth, store,
realtime, config, UI primitives, motion, images, PWA, adapters, and the language server. Run
`npm start` in the repository root or use `tarsier start <project>` to generate a project structure
and start it. Packages remain version `0.1.0` and are not yet published to npm; the examples and
workspace packages can be built and run locally.
:::
