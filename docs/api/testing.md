---
title: Testing API
---

# `@jobet1995/testing` API

Component rendering, cleanup, queries, and event helpers for DOM test environments such as Happy
DOM. The package has no runtime dependency on Vitest.

## Exports

| Export                        | Kind     | Description                                                                                        |
| ----------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `render(component, options?)` | function | Mounts a component into a container; returns `{ container, unmount }`                              |
| `cleanup()`                   | function | Unmounts every tracked `render()` result and removes auto-created containers                       |
| `screen`                      | object   | Queries over the most recent active render: `getByText`, `queryByText`, `getByRole`, `queryByRole` |
| `fireEvent(element, event)`   | function | Dispatches an event; returns `true` when not canceled                                              |
| `click(element, options?)`    | function | Dispatches a bubbling, cancelable `MouseEvent('click')`; returns `true` when not canceled          |

`TarsierMatchers` is an exported type-only interface describing `toHaveText` and `toBeVisible`
matcher names for suites that register custom matchers with `expect.extend`; the package does not
implement or register matchers itself.

## Types

- `RenderOptions` — `{ container?: Element }`. Without a container, `render` creates a `div`
  appended to `document.body`.
- `RenderResult` — `{ container: Element; unmount(): void }`.
- `Screen` — `getByText`, `queryByText`, `getByRole`, `queryByRole`.
- `FireEventOptions` — `{ bubbles?, cancelable?, detail? }`.

## Usage

```tsx
import { afterEach, expect, test } from 'vitest';
import { cleanup, click, render, screen } from '@jobet1995/testing';
import Counter from './Counter.trs';

afterEach(cleanup);

test('increments the counter', () => {
  const result = render(Counter);
  click(screen.getByRole('button'));
  expect(screen.getByRole('button').textContent).toContain('1');
  result.unmount();
});
```

## Semantics

- `render` mounts through `@jobet1995/runtime-dom` using the container's `ownerDocument`, tracks the
  render for `cleanup()`, and makes the container the "active" container for `screen` queries.
  Auto-created containers are removed from `document.body` on unmount; explicit containers are left
  in place.
- `cleanup` unmounts all tracked renders (including ones already unmounted, safely) and clears the
  active container.
- `screen` text queries normalize whitespace and accept exact strings or regular expressions.
  `getByText`/`getByRole` throw a descriptive error when no match exists; `queryBy*` variants return
  `null`. `getByText` chooses the deepest matching element in the active container. Role queries
  match the `role` attribute (breadth-first).
- `click(element, options?)` defaults to `bubbles: true` and `cancelable: true`; use `fireEvent` for
  other event types.
- Platform-neutral packages in this monorepo are tested with Node environments; DOM tests use Happy
  DOM (`render`, queries, events). See [Testing](/guide/testing) for the repository test strategy.

## See also

- [Testing guide](/guide/testing)
- [Runtime DOM API](/api/runtime-dom)
