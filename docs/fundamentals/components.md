---
title: Components
---

# Components

Components are plain functions that receive a props object and return a Tarsier element or `null`:

```tsx
import type { JSX } from '@jobet1995/core/jsx-runtime';

interface GreetingProps {
  name: string;
}

function Greeting(props: GreetingProps): JSX.Element {
  return <section class="greeting">Hello, {props.name}!</section>;
}
```

Returning `null` renders nothing. Any other return value that is not a Tarsier element throws.
Component names used in JSX start with an uppercase letter; lowercase tags are intrinsic DOM
elements. There is no wrapper helper: any function `(props) => TarsierElement | null` is a valid
component.

## Rendering and re-rendering

- **Props.** The renderer passes the JSX props object (with `key` removed) to the function. `children`
  is a normal prop. See [Props](/fundamentals/props).
- **Reactive scope.** A component instance owns a reactive scope and renders inside a reactive
  effect. A re-render happens when its props or context change, or when a signal read directly in
  the component function changes.
- **Fine-grained updates.** Dynamic expressions compiled into thunks (`() => expression`) update
  individual DOM attributes or children without re-running the component. See [JSX](/fundamentals/jsx).
- **Children.** Component output can contain other components, fragments, arrays of children, and
  primitive text values in order.
- **Lifecycle.** Use `onMount` and `onCleanup`; see [Lifecycle](/fundamentals/lifecycle).

## Types

- `Component<P>` — function component type, defaulting to `EmptyProps`.
- `AnyComponent` — any function component, used by APIs that accept a root component.
- `ComponentProps<C>` — extracts the props type of a component.
- `TarsierElement` / `ComponentReturn` — opaque element handle and `TarsierElement | null` return
  type.

The canonical definitions live in `packages/core/src/types/component.ts`. They are deliberately
DOM-free so `@jobet1995/server-renderer` can import them.

## Mounting an app

Use `createApp` from `@jobet1995/core` with a renderer adapter such as `createRenderer()` from
`@jobet1995/runtime-dom`:

```ts
import { createApp } from '@jobet1995/core';
import { createRenderer } from '@jobet1995/runtime-dom';

const app = createApp(App, {
  renderer: createRenderer(),
  container: document.getElementById('app')!,
});

app.mount();
// app.unmount() removes the tree and disposes component owners
```

`mount()` throws if the app is already mounted; `unmount()` is idempotent and the app can be mounted
again afterwards. See [Core API](/api/core) and [Custom renderers](/advanced/custom-renderers).
