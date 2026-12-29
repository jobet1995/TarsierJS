---
title: Reactivity API
---

# `@jobet1995/reactivity` API

The reactivity package implements the framework's fine-grained reactive engine: signals, memos,
effects, batching, and the ownership/disposal tree.

## Exports

| Export         | Signature                                                                    | Summary                                                                                                                |
| -------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `createSignal` | `createSignal<T>(initialValue: T, options?: SignalOptions<T>): Signal<T>`    | Creates a writable signal; default equality is `Object.is`, setter returns the resulting value and accepts an updater. |
| `createEffect` | `createEffect(effect: EffectCallback, options?: EffectOptions): void`        | Runs immediately, re-runs synchronously on tracked changes, runs cleanups on re-run/disposal.                          |
| `createMemo`   | `createMemo<T>(computation: () => T, options?: MemoOptions<T>): Accessor<T>` | Computes immediately, recomputes eagerly on tracked changes, notifies only when changed.                               |
| `createRoot`   | `createRoot<T>(fn: (dispose: () => void) => T): T`                           | Runs `fn` under a new owner and returns its result; `dispose` tears down the subtree.                                  |
| `getOwner`     | `getOwner(): Owner \| null`                                                  | Returns the active owner, or `null`.                                                                                   |
| `runWithOwner` | `runWithOwner<T>(owner: Owner \| null, fn: () => T): T`                      | Runs `fn` with an explicit owner and restores the previous one.                                                        |
| `batch`        | `batch<T>(fn: () => T): T`                                                   | Defers flushes to the end of the outermost batch, deduplicates observers, returns `fn` result; flushes on throw.       |
| `untrack`      | `untrack<T>(fn: () => T): T`                                                 | Runs `fn` without subscribing the active observer.                                                                     |
| `onCleanup`    | `onCleanup(cleanup: () => void): void`                                       | Registers a cleanup on the active owner/effect; runs on re-run or disposal in LIFO order.                              |

## Semantics

- Signal reads subscribe the active effect or memo; equality uses `Object.is` unless a custom
  `equals` is supplied. Equal writes short-circuit and return the current value.
- Memos recompute during the scheduler flush before dependent effects, and only propagate when their
  value changes.
- Effects run immediately, re-run synchronously outside batches, and run returned and `onCleanup`
  cleanups before each re-run and on disposal, in LIFO order. Errors propagate to the caller.
- `createRoot` creates an ownership scope. Effects, memos, and `onCleanup` callbacks registered
  beneath an owner are disposed together; disposal is idempotent. `onCleanup` throws outside an active
  owner and when targeting a disposed owner.
- `runWithOwner(owner, fn)` sets the active owner for `fn` and restores the previous owner
  afterwards.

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

This package owns the framework's only ownership and cleanup implementation. `@jobet1995/core`
re-exports `onCleanup`, `createRoot`, `getOwner`, `runWithOwner`, and `Owner` from
`@jobet1995/reactivity`; other packages depend on it instead of duplicating it.
