---
title: Batching
---

# Batching

## `batch`

`batch(fn)` defers reactive notifications until the outermost batch finishes and returns the
callback's result:

```ts
import { batch, createEffect, createRoot, createSignal } from '@jobet1995/reactivity';

const [first, setFirst] = createSignal(0);
const [second, setSecond] = createSignal(0);

createRoot(() => {
  createEffect(() => console.log(first(), second())); // logs once: 0 0

  const result = batch(() => {
    setFirst(1);
    setSecond(2);
    return 'done';
  });

  console.log(result); // "done"; effect ran once with 1 2
});
```

- **Deferred flush.** Signal writes inside the callback mark observers dirty without running memos or
  effects immediately. Everything flushes when the outermost batch ends.
- **Nested batches.** Inner batches join the outer batch; flushing waits for the outermost one.
- **Deduplication.** Each affected memo or effect is queued once and runs once per flush, even after
  multiple writes.
- **Return value.** `batch` returns whatever `fn` returns.
- **Exception safety.** Pending updates are still flushed when `fn` throws, and the exception
  propagates.

## `untrack`

`untrack(fn)` runs `fn` with dependency tracking suspended and returns its result:

```ts
import { createEffect, createSignal, untrack } from '@jobet1995/reactivity';

const [tracked, setTracked] = createSignal(0);
const [ignored, setIgnored] = createSignal(0);

createEffect(() => {
  tracked();
  untrack(() => ignored()); // read without subscribing
});
```

Reads inside `untrack` do not subscribe the active effect or memo. The previous tracking context is
restored afterwards.

Memos and effects are processed by the internal synchronous scheduler; `batch` and `untrack` are the
public scheduling APIs exported from `@jobet1995/reactivity`.
