---
title: Context
---

# Context

Context passes values through the component tree without prop drilling. `createContext` and
`useContext` are exported from `@jobet1995/core`:

```ts
import { createContext, useContext } from '@jobet1995/core';

const Theme = createContext('light');
```

`createContext(defaultValue)` returns a context handle with a unique `id`, the `defaultValue`, and a
`Provider` component:

```tsx
function ThemedButton() {
  const theme = useContext(Theme);
  return <button class={`theme-${theme}`}>Themed</button>;
}

function App() {
  return (
    <Theme.Provider value="dark">
      <ThemedButton />
    </Theme.Provider>
  );
}
```

## Lookup rules

- `useContext(Theme)` returns the value from the nearest enclosing `Theme.Provider`, or
  `Theme.defaultValue` when no provider is present.
- Contexts are independent and keyed by their `id`; nested providers override outer ones.
- Providers work during both DOM rendering and server rendering.
- A Provider's `value` is compared with `Object.is`. When it changes, descendants beneath that
  provider are recreated with the new context map.

## Reactive values in context

Context carries ordinary values. To share reactive state, pass a signal accessor (a function) or
another reactive getter as the value and call it where needed:

```tsx
import { createContext, useContext } from '@jobet1995/core';
import { createSignal, type Accessor } from '@jobet1995/reactivity';

const Theme = createContext<Accessor<'light' | 'dark'>>(() => 'light');

function ThemedButton() {
  const getTheme = useContext(Theme);
  return <button class={getTheme()}>Themed</button>;
}

function App() {
  const [theme] = createSignal<'light' | 'dark'>('light');
  return (
    <Theme.Provider value={theme}>
      <ThemedButton />
    </Theme.Provider>
  );
}
```

Reading the accessor in a component render or compiled dynamic thunk tracks the reactive dependency,
so updates propagate to consumers without changing the context value or recreating the provider
subtree. For the default value, provide a getter function as the context default (or omit the
provider).
