# @tarsier/store

> Named reactive stores built on Tarsier.js signals for shared application state.

**Status:** scaffolding only (Phase 5 priority). `createStore()` is a typed placeholder that throws
a "not implemented" error.

## Responsibility

- `store/` — `createStore` plus `Store` and `StoreOptions` types

```ts
import { createStore } from '@tarsier/store';

// Planned usage — currently throws "not implemented".
const cart = createStore({
  name: 'cart',
  initialState: { items: [] as string[] },
});

cart.state(); // reactive read
cart.setState({ items: ['tarsier-mug'] });
```

## Existing behaviour

| Export        | Kind     | Current state        |
| ------------- | -------- | -------------------- |
| `createStore` | function | Placeholder (throws) |

`Store` and `StoreOptions` types are exported from the package root.

## Design notes

- No action/getter boilerplate: stores are plain reactive state with `setState`, `reset`, and
  `subscribe`; derived values can use `createMemo` from `@tarsier/reactivity`.
- State is intended to be backed by signals so components update only affected DOM nodes.
- For server rendering, create stores per request (or use a registry) to avoid cross-request state
  leaks; a registry helper is planned.
- Devtools integration (named stores, timelines) is planned.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/reactivity`
