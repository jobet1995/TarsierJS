---
title: Props
---

# Props

::: warning Status: types only (Phase 1)
Props are typed, but they are not passed to components at runtime yet. Component execution and prop
normalisation belong to the Phase 1 renderer work.
:::

Props are plain typed objects. Declare the shape you accept and use it with `Component<P>`:

```ts
import type { Component } from '@tarsier/core';

interface BadgeProps {
  readonly label: string;
  readonly tone?: 'neutral' | 'success' | 'warning';
}

const Badge: Component<BadgeProps> = (props) => {
  // Runtime rendering is not implemented yet.
  return null;
};
```

`ComponentProps<typeof Badge>` resolves to `BadgeProps`, which is useful for wrapper components and
typed helpers.

## House rules

- `exactOptionalPropertyTypes` is enabled, so optional props accept omitted values but not an
  explicit `undefined` unless you include `| undefined` in the type.
- Props are `readonly` by convention; mutating them will not be part of the public model.
- `children` is a normal prop in the JSX types (`ComponentChildren`), not an implicit global.

## TODO

- [ ] Define how `children`, spread props, and default values are resolved at runtime.
- [ ] Decide whether prop helpers (merging, splitting) are needed; `component/props.ts` is empty for
      now.
- [ ] Document reactive prop access once binding semantics exist.
