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
      One framework for browser UI, JSX compilation, routing, project tooling, devtools, testing,
      and server-side rendering with hydration. Planned across Phases 1–4.
  - title: TypeScript-first
    details:
      Strict TypeScript, ESM packages, and a scoped automatic JSX runtime with typed HTML and SVG
      intrinsic elements.
---

::: warning Project status: scaffolding
Tarsier.js is in its initial scaffolding phase. The packages, configuration, documentation,
examples, and tests are in place for the whole stack, but **no framework functionality is
implemented yet** — in the browser, on the server, or in the tooling. Runtime exports currently
throw "not implemented" errors.
:::
