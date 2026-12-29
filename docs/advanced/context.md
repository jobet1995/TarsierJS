---
title: Context
---

# Context

::: warning Status: placeholder (Phase 1)
`createContext` and `useContext` are exported from `@tarsier/core` as placeholders that throw
"not implemented". There is no provider component or runtime lookup yet.
:::

Context is intended to pass values through the component tree without prop drilling. The public
types currently defined are:

```ts
import type { Context } from '@tarsier/core';

// interface Context<T> {
//   readonly id: symbol;
//   readonly defaultValue: T;
// }
```

## Open design questions

- How providers are declared in JSX (a `Provider` component returned by `createContext`, a dedicated
  `<ContextProvider>` component, or another mechanism) is **undecided**. No provider API is exported
  yet, so no example can be shown without inventing behaviour.
- Whether `useContext` subscribes to reactive values stored in context is not decided.
- Error behaviour when a context has no provider (returning `defaultValue` vs throwing) will be
  settled during implementation.

## TODO

- [ ] Implement context propagation with component ownership and disposal.
- [ ] Choose and document the provider API.
- [ ] Add tests for default values, nearest-provider resolution, and dynamic updates.
