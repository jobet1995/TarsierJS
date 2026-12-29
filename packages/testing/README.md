# @tarsierjs/testing

> Component and application testing helpers for Happy DOM (and other DOM) environments.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                   | Description                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| `render`                 | Mounts a component into a container; returns `{ container, unmount }`       |
| `cleanup`                | Unmounts all tracked `render()` results and removes auto-created containers |
| `screen`                 | Queries over the most recent active container                               |
| `fireEvent`              | Dispatches an event; returns `true` when not canceled                       |
| `click`                  | Dispatches a bubbling, cancelable click event                               |
| `TarsierMatchers` (type) | Type declarations for `toHaveText` / `toBeVisible` matcher names            |

`screen` exposes `getByText`, `queryByText`, `getByRole`, and `queryByRole`. Text matching
normalizes whitespace and supports exact strings or regular expressions; role queries match the
`role` attribute.

## Usage

```tsx
import { afterEach, expect, test } from 'vitest';
import { cleanup, click, render, screen } from '@tarsierjs/testing';
import { Counter } from './Counter.trs';

afterEach(cleanup);

test('increments the counter', () => {
  render(Counter);
  click(screen.getByRole('button'));
  expect(screen.getByRole('button').textContent).toContain('1');
});
```

`@tarsierjs/testing` carries no runtime dependency on Vitest; `TarsierMatchers` describes optional
`expect.extend` matcher types for test suites that register them.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/core`
- `@tarsierjs/runtime-dom`
