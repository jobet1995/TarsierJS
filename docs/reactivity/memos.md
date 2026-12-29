---
title: Memos
---

# Memos

::: warning Status: placeholder (Phase 1)
`createMemo` is a typed placeholder that throws "not implemented".
:::

Memos are intended to cache derived values and notify dependents only when the computed value
actually changes:

```ts
import type { Accessor, MemoOptions } from '@tarsier/reactivity';

type Double = (count: number) => Accessor<number>;
// const double: Double = (count) => createMemo(() => count * 2);
// The line above is illustrative only: createMemo currently throws.
```

## Existing types

| Type                   | Meaning                                                    |
| ---------------------- | ---------------------------------------------------------- |
| `MemoOptions<T>`       | Optional custom equality check (`equals`) and debug `name` |
| `Accessor<T>` (return) | Memos are read-only accessors, not writable signals        |

## TODO

- [ ] Implement lazy recomputation and equality short-circuiting.
- [ ] Define memo ownership and disposal behaviour with `createRoot`.
- [ ] Benchmark memo chains once the reactive engine exists.
