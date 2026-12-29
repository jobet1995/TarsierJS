---
title: Batching
---

# Batching

::: warning Status: placeholder (Phase 1)
`batch` and `untrack` are typed placeholders that throw "not implemented".
:::

`batch(fn)` is intended to defer effect notifications until `fn` returns, flushing each affected
observer once even when several signals were written:

```ts
import { batch } from '@tarsier/reactivity';

// Currently throws "not implemented".
batch(() => {
  // Multiple signal writes will eventually flush together.
});
```

`untrack(fn)` is intended to read reactive state without subscribing the active observer.

## Existing behaviour

| API       | Current state               |
| --------- | --------------------------- |
| `batch`   | Placeholder export (throws) |
| `untrack` | Placeholder export (throws) |

The internal scheduler module (`packages/reactivity/src/scheduler/scheduler.ts`) is an empty
placeholder and is not exported publicly.

## TODO

- [ ] Implement the effect scheduler with deterministic ordering.
- [ ] Define nested batch semantics and exception safety.
- [ ] Expose scheduler diagnostics to `@tarsier/devtools` once both exist.
