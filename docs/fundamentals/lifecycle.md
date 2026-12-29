---
title: Lifecycle
---

# Lifecycle

::: warning Status: placeholder throws (Phase 1)
`onMount` is a typed placeholder that throws "not implemented". Components have no lifecycle yet.
:::

## Planned hooks

| API                                        | Package                     | Current state                          |
| ------------------------------------------ | --------------------------- | -------------------------------------- |
| `onMount`                                  | `@tarsier/core`             | Placeholder function (throws)          |
| `onCleanup`                                | `@tarsier/core` (re-export) | Re-exported from `@tarsier/reactivity` |
| `createRoot` / `getOwner` / `runWithOwner` | `@tarsier/core` (re-export) | Re-exported from `@tarsier/reactivity` |

## Ownership rule

`@tarsier/reactivity` is the single source of truth for ownership and cleanup. Core's
`src/ownership/index.ts` and `src/lifecycle/on-cleanup.ts` only re-export the reactivity functions.
A unit test asserts that `onCleanup` from core and from reactivity are the same function.

When implemented, `onCleanup` is expected to register work against the active owner, and `onMount`
is expected to run a callback after the component's first DOM mount, tied to the component's
ownership scope. Those semantics are **not implemented yet**.

## TODO

- [ ] Implement ownership roots, cleanup registration, and disposal in `@tarsier/reactivity`.
- [ ] Implement `onMount` on top of the ownership API and the renderer mount hook.
- [ ] Define error handling and ordering for cleanup callbacks.
- [ ] Document lifecycle behaviour with runnable tests once the runtime exists.
