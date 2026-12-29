---
title: Signals
---

# Signals

Signals are fine-grained reactive state. `createSignal` from `@tarsierjs/reactivity` returns a
readable getter and a writable setter:

```ts
import { createSignal } from '@tarsierjs/reactivity';

const [count, setCount] = createSignal(0);

count(); // 0
setCount(1); // returns 1
setCount((previous) => previous + 1); // returns 2
```

## Behaviour

- **Automatic tracking.** Reading the getter inside an effect or memo subscribes that observer to the
  signal. Reads outside an observer (or inside `untrack`) do not subscribe.
- **Value and updater forms.** The setter accepts a replacement value or an updater function that
  receives the previous value.
- **Setter return value.** The setter returns the resulting signal value, including when an equality
  check short-circuits the write.
- **Equality short-circuit.** Values are compared with `Object.is` by default. Pass
  `equals(previous, next)` in the options to customise the check. When equal, the signal keeps its
  existing value and no observer is notified.
- **Options.** `SignalOptions<T>` accepts `equals` and a debug `name` label.
- **Synchronous updates.** Observers are marked dirty and flushed synchronously unless the write
  happens inside `batch` (see [Batching](/reactivity/batching)).

## Types

| Type               | Meaning                                                                |
| ------------------ | ---------------------------------------------------------------------- |
| `Accessor<T>`      | `() => T`, used for signals, memos, and reactive reads                 |
| `Setter<T>`        | Accepts a replacement value or an updater receiving the previous value |
| `Signal<T>`        | `readonly [get: Accessor<T>, set: Setter<T>]`                          |
| `SignalOptions<T>` | Optional custom equality check and debug label                         |
