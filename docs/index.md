---
layout: home
hero:
  name: Tarsier.js
  text: See changes. React instantly.
  tagline: A TypeScript-first UI framework built around fine-grained reactivity and direct DOM rendering.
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
  - title: TypeScript-first
    details:
      Strict TypeScript, ESM packages, and a scoped automatic JSX runtime with typed HTML and SVG
      intrinsic elements.
---

::: warning Project status: scaffolding
Tarsier.js is in its initial scaffolding phase. The packages, configuration, documentation,
examples, and tests are in place, but **no framework functionality is implemented yet**. Runtime
exports currently throw "not implemented" errors.
:::
