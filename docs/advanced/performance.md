---
title: Performance
---

# Performance

::: warning Status: design goals only
There is no implementation and there are no benchmarks yet. Do not expect performance claims from
Tarsier.js at this stage.
:::

## Design goals

- **Fine-grained updates:** DOM bindings are intended to subscribe to the exact signals they read,
  so a state change updates only the affected nodes instead of re-rendering a component tree.
- **No virtual DOM:** the renderer is meant to create DOM nodes directly and bind reactive values to
  them.
- **Compiler-assisted:** `@tarsier/compiler` is planned to classify static and dynamic JSX regions
  conservatively, using the TypeScript compiler API.
- **Opt-in devtools:** `@tarsier/devtools` is a separate package so inspection code can be left out
  of production builds.

## Current reality

- Every runtime path throws "not implemented".
- `tests/benchmarks/README.md` lists the planned benchmark suite; nothing is measured yet.

## TODO

- [ ] Implement the foundation packages before making any performance claims.
- [ ] Add signal, scheduler, and DOM update micro-benchmarks.
- [ ] Publish reproducible benchmark results with environment details.
