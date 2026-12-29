---
title: Reactivity API
---

# `@tarsier/reactivity` API

::: warning Status: scaffolding
Every function below is a typed placeholder that throws a "not implemented" error. Signatures are
provisional until the Phase 1 reactive engine is implemented.
:::

## Planned exports

| Export         | Kind     | Current state        |
| -------------- | -------- | -------------------- |
| `createSignal` | function | Placeholder (throws) |
| `createEffect` | function | Placeholder (throws) |
| `createMemo`   | function | Placeholder (throws) |
| `createRoot`   | function | Placeholder (throws) |
| `getOwner`     | function | Placeholder (throws) |
| `runWithOwner` | function | Placeholder (throws) |
| `batch`        | function | Placeholder (throws) |
| `untrack`      | function | Placeholder (throws) |
| `onCleanup`    | function | Placeholder (throws) |

## Types

| Type                                               | Meaning                                       |
| -------------------------------------------------- | --------------------------------------------- |
| `Accessor<T>`                                      | `() => T`                                     |
| `Setter<T>`                                        | Replacement value or updater function         |
| `Signal<T>`                                        | `readonly [get: Accessor<T>, set: Setter<T>]` |
| `SignalOptions<T>`                                 | Optional `equals` and `name`                  |
| `EffectCallback`, `EffectCleanup`, `EffectOptions` | Effect function, cleanup function, options    |
| `MemoOptions<T>`                                   | Optional `equals` and `name`                  |
| `Owner`                                            | Ownership scope with `dispose()`              |
| `RootCallback<T>`                                  | `(dispose: () => void) => T`                  |

## Ownership

This package owns the framework's only ownership and cleanup implementation. `@tarsier/core` and
`@tarsier/devtools` re-export or depend on it; they do not duplicate it.

## TODO

- [ ] Implement the primitives and update this reference.
- [ ] Document equality defaults, updater semantics, and disposal ordering once settled.
