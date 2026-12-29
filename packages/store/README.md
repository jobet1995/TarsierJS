# @tarsierjs/store

> Named reactive global stores built on Tarsier.js signals.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

- `createStore<TState extends object>(options)` — creates a store from `{ name, initialState }`.

Types: `StoreOptions`, `Store`.

## Usage

```ts
import { createStore } from '@tarsierjs/store';

interface CounterState {
  count: number;
  label: string;
}

const counter = createStore<CounterState>({
  name: 'counter',
  initialState: { count: 0, label: 'Clicks' },
});

counter.state(); // reactive read of the whole state
counter.setState({ count: 1 }); // immutable partial merge
const unsubscribe = counter.subscribe((state) => console.log(state.count));
counter.reset(); // restores { count: 0, label: 'Clicks' }
unsubscribe();
```

## Behaviour

- State lives in a signal local to each store instance, so separate stores (including per-request
  stores during server rendering) never share state.
- `setState(patch)` merges patches immutably, ignores empty patches/no-op writes (shallow `Object.is`
  comparison), and notifies subscribers only when a value actually changes.
- `reset()` restores a copy of the initial state and notifies subscribers if anything changed.
- `subscribe(listener)` returns an idempotent unsubscribe function. Listener errors do not stop
  later subscribers; the first error is rethrown after all listeners run.
- Derived values compose with `createMemo` from `@tarsierjs/reactivity` — no actions/getters
  boilerplate is required.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/reactivity`
