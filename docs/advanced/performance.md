---
title: Performance
---

# Performance

Tarsier.js is built around fine-grained updates and direct DOM rendering. The runtime and compiler
are implemented, but no reproducible benchmark results are published yet, so treat performance as a
design property rather than a measured claim.

## Design properties

- **Fine-grained updates:** DOM bindings subscribe to the exact signals they read, so a state change
  updates only the affected nodes instead of re-rendering a component tree. Signals de-duplicate
  writes with equality checks, `batch()` collapses multiple writes into one flush, and memos only
  notify dependents when their value changes.
- **No virtual DOM:** the renderer creates DOM nodes directly and binds reactive values to them.
  Compiler-emitted thunks update dynamic attributes and children in place while preserving
  unaffected DOM node identity.
- **Compiler-assisted:** `@tarsier/compiler` classifies JSX attributes and children conservatively
  with `isDynamicExpression` and wraps dynamic intrinsic expressions in fine-grained bindings, so
  component functions do not need to re-run on every state change.
- **Small reactive core:** signals, effects, memos, ownership, and batching are dependency-light
  TypeScript with no runtime dependencies.
- **Opt-in devtools:** `@tarsier/devtools` is a separate package so inspection code can be left out
  of production builds.

## Current state

- Unit and integration tests verify behavior such as minimal DOM updates, batching, and preserved
  node identity.
- `tests/benchmarks/README.md` describes the planned benchmark suite; no measurements are checked in
  yet.

## TODO

- [ ] Add signal, scheduler, compiler, and DOM update micro-benchmarks.
- [ ] Publish reproducible benchmark results with environment details.
