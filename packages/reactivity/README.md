# @tarsierjs/reactivity

> Fine-grained reactive primitives, dependency tracking, ownership, and cleanup for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export         | Kind     | Description                                                                    |
| -------------- | -------- | ------------------------------------------------------------------------------ |
| `createSignal` | function | Creates a readable/writable signal with `Object.is` equality by default        |
| `createEffect` | function | Runs a side effect immediately and re-runs it when tracked dependencies change |
| `createMemo`   | function | Derived value that recomputes eagerly and notifies dependents only on change   |
| `createRoot`   | function | Creates an ownership scope for effects and cleanup                             |
| `getOwner`     | function | Returns the active owner scope, or `null`                                      |
| `runWithOwner` | function | Runs a callback under a specific owner                                         |
| `batch`        | function | Groups writes so dependent effects run once with the final values              |
| `untrack`      | function | Reads values without recording dependencies                                    |
| `onCleanup`    | function | Registers cleanup for the current owner (LIFO order on disposal)               |

Types: `Accessor`, `Setter`, `Signal`, `SignalOptions`, `EffectCallback`, `EffectCleanup`,
`EffectOptions`, `RootCallback`, `MemoOptions`, `Owner`.

## Usage

```ts
import {
  batch,
  createEffect,
  createMemo,
  createRoot,
  createSignal,
  onCleanup,
} from '@tarsierjs/reactivity';

const [count, setCount] = createSignal(0);
const doubled = createMemo(() => count() * 2);

createRoot((dispose) => {
  createEffect(() => {
    console.log(count(), doubled());
  });
  onCleanup(() => console.log('disposed'));
  batch(() => {
    setCount(1);
    setCount(2);
  });
  dispose();
});
```

- Signals support updater functions (`setCount((value) => value + 1)`), optional custom equality via
  `SignalOptions.equals`, and return the current value from the setter call.
- Effects run synchronously when created (outside a batch) and after a `batch` completes; cleanup
  callbacks from the previous run execute before the next run.
- Ownership and cleanup live here — `@tarsierjs/core` re-exports them and never duplicates them.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies. `@tarsierjs/core`, `@tarsierjs/runtime-dom`, `@tarsierjs/router`,
`@tarsierjs/forms`, `@tarsierjs/i18n`, `@tarsierjs/store`, `@tarsierjs/realtime`, `@tarsierjs/devtools`,
`@tarsierjs/testing`, and `@tarsierjs/server-renderer` depend on it directly or transitively.
