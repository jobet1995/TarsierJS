---
title: Memos
---

# Memos

`createMemo` creates a cached derived value. It returns a read-only `Accessor<T>`:

```ts
import { createMemo, createSignal } from '@tarsierjs/reactivity';

const [count, setCount] = createSignal(2);
const doubled = createMemo(() => count() * 2);

doubled(); // 4
setCount(3);
doubled(); // 6
```

## Behaviour

- **Immediate initial computation.** The computation runs when the memo is created and tracks every
  signal or memo it reads.
- **Eager recomputation.** When a tracked dependency changes, the memo recomputes during the
  scheduler flush before dependent effects run. A read while dirty also recomputes on demand.
- **Equality gate.** The memo compares the previous and next value with `Object.is` by default, or
  with `options.equals`. Dependents are notified only when the value actually changes.
- **Ownership and disposal.** A memo created inside an owner is registered with that owner and is
  disposed with it; disposal detaches its dependencies and disposes cleanups created during its
  computation.
- **Options.** `MemoOptions<T>` accepts `equals` and a debug `name` label.

## Types

| Type                   | Meaning                                                    |
| ---------------------- | ---------------------------------------------------------- |
| `MemoOptions<T>`       | Optional custom equality check (`equals`) and debug `name` |
| `Accessor<T>` (return) | Memos are read-only accessors, not writable signals        |
