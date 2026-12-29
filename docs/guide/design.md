---
title: Design principles
---

# What makes Tarsier.js different

Tarsier.js is a TypeScript-first full-stack framework built on **simplicity, explicitness, and
fine-grained updates** — from the browser DOM to the server and build tooling. It aims to cover the
complete application stack without copying the programming model of any other framework.

## The Tarsier way

| Principle                                 | What it means in practice                                                                                                                                                                                                                      |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **One reactive model everywhere**         | Signals and ownership are the single mental model. The DOM renderer, forms, i18n, stores, realtime, head, and devtools all read and write the same reactive primitives. No separate state library and no dual reactivity systems.              |
| **Direct DOM, never a virtual DOM**       | Bindings subscribe to the exact signals they read and update only the affected DOM nodes. There is no virtual DOM tree to diff and no dependency-array tuning.                                                                                 |
| **Code-first `.trs` files**               | A single-file component is a TypeScript + JSX module with one optional trailing `@style` section. No `<template>` language, no `<script setup>`, no `defineProps` macros, no directive prefixes.                                               |
| **JSX is the only markup**                | Components in `.tsx` and `.trs` share the same syntax, the same typed intrinsic elements, and the same automatic runtime. There is no second template DSL to learn.                                                                            |
| **Content is first-class**                | The framework ships a CMS-like, file-based content layer: Markdown files in collections with frontmatter, typed schemas, typed queries, and a search index — no external CMS required.                                                         |
| **Full-stack type continuity**            | Typed content entries, form values, i18n messages, route params, REST/GraphQL clients, server routes, and head descriptors all flow through TypeScript. Public APIs are explicit functions and plain objects.                                  |
| **Platform-neutral core + thin adapters** | Core, compiler, content, data, forms, i18n, head, server, store, realtime, and auth logic avoid DOM/Node globals. Host-specific code lives in adapters (`@tarsierjs/runtime-dom`, `@tarsierjs/adapters/node`, `@tarsierjs/adapters/fetch`).    |
| **Complete, but modular**                 | Every capability is its own small ESM package. Start with `@tarsierjs/reactivity` + `@tarsierjs/core` + `@tarsierjs/runtime-dom` and add routing, content, forms, auth, UI, PWA, and so on only when needed. Only the foundation is mandatory. |
| **No hidden magic**                       | No decorators, no code-generation macros, no implicit file-system routing, no implicit env loading, and no `any` in public APIs. Files and functions do what their names say.                                                                  |
| **Honest by construction**                | APIs do not return fake data, documentation distinguishes implemented features from planned ones, and tests prove behavior rather than only asserting scaffolding.                                                                             |

## Compared with typical framework models

| Concern               | Typical virtual-DOM frameworks   | Template-based SFC frameworks                               | Tarsier.js                                                                                                                             |
| --------------------- | -------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Update model          | Re-render + diff a VDOM tree     | Compiled template + reactivity                              | Fine-grained signals + direct DOM bindings                                                                                             |
| Markup                | JSX in `.jsx` / `.tsx`           | HTML-like template with directives                          | JSX everywhere, including inside `.trs`                                                                                                |
| Framework files       | Standard `.tsx` / `.jsx` / `.ts` | `.vue` components for Vue; standard `.ts` / `.js` otherwise | Tarsier family: `.trs` components, `.trx` modules, `.trm` content, `.trc` config                                                       |
| Single-file component | Usually not provided             | `<template>` + `<script>` + `<style>`                       | `.trs`: TS + JSX module, optional trailing `@style`                                                                                    |
| Props                 | Runtime prop objects or macros   | `defineProps`-style macros                                  | Typed function parameters                                                                                                              |
| Content               | Separate CMS or plugin           | Content module or external integration                      | Built-in Markdown collections + typed queries + search                                                                                 |
| Data                  | Fetch/query library of choice    | `$fetch` / GraphQL modules                                  | Typed REST + GraphQL clients with shared request cache                                                                                 |
| Server                | API routes tied to a host        | Server routes tied to a plugin                              | Platform-neutral `@tarsierjs/server` + tiny Node/Fetch adapters                                                                        |
| Extras                | Add-on libraries                 | Provider ecosystem                                          | Optional official modules: forms, i18n, head, auth, store, realtime, config, UI, motion, image, PWA, search, adapters, language server |
| Styling               | CSS-in-JS or separate CSS files  | Scoped `<style>` blocks                                     | Optional `@style` section in `.trs`, scoped by default                                                                                 |

## Non-goals and boundaries

- No virtual DOM, no template DSL, no decorators, no compiler macros.
- No bundled database driver/ORM — sessions and data access are injected through explicit interfaces
  and stores.
- No bundled visual design system — `@tarsierjs/ui` is headless and unstyled on purpose.
- No mandatory directory conventions beyond `.trs` files and content collections; the CLI scaffolds a
  structure, it does not require one.
- No runtime image service or external CMS dependency; content and images are built locally.
- No implicit environment loading — configuration is an explicit, typed `parse` function.

## Current reality

All packages are implemented and covered by automated tests. Packages remain version `0.1.0` and are
not yet published to npm; planned follow-ups include the LSP client, end-to-end/browser benchmarks,
and direct `tarsier.config.trc` loading in the CLI. See the [Capability map](/guide/capabilities)
for the complete feature inventory.
