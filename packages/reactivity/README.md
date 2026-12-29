# @tarsier/reactivity

> Fine-grained reactive primitives, dependency tracking, ownership, and cleanup for Tarsier.js.

**Status:** scaffolding only (Phase 1 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error. The test files contain `it.todo` entries describing the intended
behaviour.

## Responsibility

This package is the authoritative owner of:

- Signals and dependency tracking (`signal/`)
- Reactive effects (`effect/`)
- Memoized derived values (`memo/`)
- Reactive ownership, disposal, and cleanup (`owner/`, `utilities/on-cleanup.ts`)
- Update batching and scheduling (`scheduler/`)

`@tarsier/core` re-exports the ownership and cleanup APIs from this package. It must never provide
a second implementation.

## Planned public API

| Export                                                                                                                                      | Kind     | Current state               |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------- |
| `createSignal`                                                                                                                              | function | placeholder (throws)        |
| `createEffect`                                                                                                                              | function | placeholder (throws)        |
| `createMemo`                                                                                                                                | function | placeholder (throws)        |
| `createRoot`                                                                                                                                | function | placeholder (throws)        |
| `getOwner`                                                                                                                                  | function | placeholder (throws)        |
| `runWithOwner`                                                                                                                              | function | placeholder (throws)        |
| `batch`                                                                                                                                     | function | placeholder (throws)        |
| `untrack`                                                                                                                                   | function | placeholder (throws)        |
| `onCleanup`                                                                                                                                 | function | placeholder (throws)        |
| `Accessor`, `Setter`, `Signal`, `SignalOptions`, `EffectCallback`, `EffectCleanup`, `EffectOptions`, `RootCallback`, `MemoOptions`, `Owner` | types    | available for type-checking |

Signatures are provisional and will be refined while the reactive engine is implemented.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

This package has no runtime dependencies. `@tarsier/core`, `@tarsier/runtime-dom`, `@tarsier/router`,
`@tarsier/devtools`, `@tarsier/testing`, and `@tarsier/server-renderer` depend on it (directly or
transitively).
