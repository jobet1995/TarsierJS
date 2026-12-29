---
title: Components
---

# Components

::: warning Status: types only (Phase 1)
Component types exist in `@tarsier/core`; there is no component runtime yet. Rendering a component
requires the Phase 1 renderer.
:::

A Tarsier.js component is intended to be a plain function that receives props and returns
`JSX.Element | null`:

```ts
import type { Component } from '@tarsier/core';

interface GreetingProps {
  name: string;
}

const Greeting: Component<GreetingProps> = (props) => {
  // Returning JSX requires the Phase 1 runtime; JSX factories currently throw.
  return null;
};
```

## What exists today

- `Component<P>` — function component type, defaulting to `EmptyProps`.
- `AnyComponent` — any function component, used by APIs that accept a root component.
- `ComponentProps<C>` — extracts the props type of a component.
- `TarsierElement` / `ComponentReturn` — opaque element handle and `TarsierElement | null` return
  type.

The canonical definitions live in `packages/core/src/types/component.ts`. They are deliberately
DOM-free so `@tarsier/server-renderer` can import them.

## TODO

- [ ] Decide whether components need a wrapper helper (for example `defineComponent`); none is
      exported yet because plain functions already satisfy `Component`.
- [ ] Define component identity, keyed lists, and re-render boundaries during Phase 1.
- [ ] Document component composition with runnable examples once the runtime exists.
