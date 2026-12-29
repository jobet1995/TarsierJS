---
title: Effects
---

# Effects

`createEffect` registers a reactive side effect. The callback runs immediately and re-runs whenever
a signal or memo read during its execution changes:

```ts
import { createEffect, createRoot, createSignal, onCleanup } from '@jobet1995/reactivity';

createRoot((dispose) => {
  const [count, setCount] = createSignal(0);

  createEffect(() => {
    const value = count();
    onCleanup(() => console.log('cleanup', value));
    return () => console.log('returned cleanup', value);
  });

  setCount(1); // effect re-runs synchronously
  dispose(); // effect is disposed
});
```

## Behaviour

- **Runs immediately.** `createEffect` runs the callback once synchronously when called, then tracks
  signals and memos read during that run.
- **Synchronous re-runs.** Outside `batch`, updates re-run tracked effects synchronously. Effects
  created without an owner are not automatically disposed.
- **Cleanups.** An effect can return a cleanup function and/or register cleanups with `onCleanup`.
  Cleanups run before each re-run and when the effect is disposed. They run in LIFO (reverse
  registration) order, so a returned cleanup runs before `onCleanup` callbacks registered during the
  same run.
- **Owner-scoped.** Effects created under an active owner (`createRoot`, component instance) are
  disposed with it. Each run gets its own ownership scope for nested effects and cleanups.
- **Errors propagate.** If an effect throws, the error propagates to the caller (the first error from
  a flush is rethrown) and the failing effect is disposed.
- **Options.** `EffectOptions` accepts a debug `name` label.

`onCleanup` (from `@jobet1995/reactivity`, re-exported by `@jobet1995/core`) registers cleanup work
against the active owner or enclosing effect. Calling it outside an active owner throws.

## Types

| Type             | Meaning                       |
| ---------------- | ----------------------------- |
| `EffectCallback` | `() => void \| EffectCleanup` |
| `EffectCleanup`  | `() => void`                  |
| `EffectOptions`  | Optional debug label (`name`) |

See [Batching](/reactivity/batching) for `batch` and `untrack`.
