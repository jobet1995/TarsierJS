---
title: Effects
---

# Effects

::: warning Status: placeholder (Phase 1)
`createEffect` is a typed placeholder that throws "not implemented". Nothing subscribes to signals
yet.
:::

Effects are intended to run side effects that automatically re-run when reactive values read during
their execution change. `createEffect` accepts an `EffectCallback` that may return a cleanup
function:

```ts
import type { EffectCallback } from '@tarsier/reactivity';

const persist: EffectCallback = () => {
  // Read reactive values here (not implemented yet).
  return () => {
    // Optional cleanup, run before the next execution (not implemented yet).
  };
};
```

## Existing types

| Type             | Meaning                       |
| ---------------- | ----------------------------- |
| `EffectCallback` | `() => void \| EffectCleanup` |
| `EffectCleanup`  | `() => void`                  |
| `EffectOptions`  | Optional debug label (`name`) |

`onCleanup` (from `@tarsier/reactivity`, re-exported by `@tarsier/core`) will register cleanup work
against the active owner.

## TODO

- [ ] Implement effect scheduling, cleanup ordering, and error propagation.
- [ ] Define how effects inherit owners and how nested effects are disposed.
- [ ] Decide the effect timing model (sync vs microtask) before documenting it.
