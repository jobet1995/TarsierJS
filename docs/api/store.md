---
title: Store API
---

# `@tarsierjs/store` API

Named reactive stores built on `@tarsierjs/reactivity` signals.

## Exports

| Export                 | Kind     | Description                                            |
| ---------------------- | -------- | ------------------------------------------------------ |
| `createStore(options)` | function | Creates a reactive store from `{ name, initialState }` |

## Types

- `StoreOptions<TState extends object>` — `{ name: string; initialState: TState }`.
- `Store<TState extends object>` — `{ name, state(), setState(patch), reset(), subscribe(listener) }`.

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
counter.reset();
unsubscribe();
```

## Semantics

- State lives in a signal local to each store instance, so separate stores (including per-request
  stores during server rendering) never share state.
- `state()` is a reactive accessor; reading it inside effects, memos, or compiled JSX thunks tracks
  the store.
- `setState(patch)` merges a partial patch immutably and only notifies when a value actually changes
  (shallow `Object.is` comparison). Empty or no-op patches do nothing.
- `subscribe(listener)` receives the next state on changes and returns an idempotent unsubscribe
  function. Listener errors do not stop later subscribers; the first thrown error is rethrown after
  notifying everyone.
- `reset()` restores a copy of the initial state and notifies subscribers if anything changed.
- Derived values compose with `createMemo` from `@tarsierjs/reactivity`; no action/getter
  boilerplate is required.

## See also

- [Reactivity API](/api/reactivity)
- [Ecosystem modules](/advanced/ecosystem)
