---
title: Props
---

# Props

Props are plain objects passed to a component function. Declare the shape you accept and use it with
`Component<P>`:

```tsx
import type { Component } from '@tarsierjs/core';

interface BadgeProps {
  readonly label: string;
  readonly tone?: 'neutral' | 'success' | 'warning';
}

const Badge: Component<BadgeProps> = (props) => (
  <span class={`badge badge-${props.tone ?? 'neutral'}`}>{props.label}</span>
);
```

`ComponentProps<typeof Badge>` resolves to `BadgeProps`, which is useful for wrapper components and
typed helpers.

## Runtime behaviour

- JSX props become the props object passed to the component. `key` is reserved by JSX (it becomes the
  descriptor `key`) and is stripped from `props`.
- `children` is a normal prop (`ComponentChildren`), not an implicit global.
- Passing new props from a parent updates the child component's props and schedules a re-render.
- Props may be any value, including functions and signal accessors. For intrinsic DOM elements,
  functions in non-event, non-`ref` props are treated as reactive thunks by the DOM renderer; for
  components they are ordinary prop values. Pass a signal accessor when a child should read reactive
  state itself.
- On intrinsic elements the DOM renderer handles `class`/`className`, `style`, event handlers
  (`onClick`, etc.), and `ref`, and normalizes HTML/SVG attribute names.
- There are no runtime prop-merging or normalization helpers in core; props are passed through as
  created by JSX.

## House rules

- `exactOptionalPropertyTypes` is enabled, so optional props accept omitted values but not an
  explicit `undefined` unless you include `| undefined` in the type.
- Props are `readonly` by convention; mutating them will not be part of the public model.
- `children` is a normal prop in the JSX types (`ComponentChildren`), not an implicit global.
