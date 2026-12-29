---
title: Signals
---

# Signals

::: warning Status: placeholder (Phase 1)
`createSignal` is exported from `@tarsier/reactivity` as a typed placeholder that throws
"not implemented". No dependency tracking exists yet.
:::

Signals are the intended primitive for fine-grained reactive state. A signal pairs a getter
(`Accessor<T>`) with a setter (`Setter<T>`):

```ts
import type { Signal } from '@tarsier/reactivity';

// Shape of the planned return type.
type CountSignal = Signal<number>;
// readonly [get: () => number, set: (value: number | ((previous: number) => number)) => number]

// Calling createSignal(0) currently throws "not implemented".
```

## Existing types

| Type               | Meaning                                                                |
| ------------------ | ---------------------------------------------------------------------- |
| `Accessor<T>`      | `() => T`, used for signals, memos, and reactive reads                 |
| `Setter<T>`        | Accepts a replacement value or an updater receiving the previous value |
| `Signal<T>`        | `readonly [get: Accessor<T>, set: Setter<T>]`                          |
| `SignalOptions<T>` | Optional custom equality check and debug label                         |

## TODO

- [ ] Implement signal storage, read/write tracking, and equal-value short-circuiting.
- [ ] Define setter return values and updater semantics precisely once implemented.
- [ ] Add runnable examples after the Phase 1 reactive engine lands.
