# @tarsierjs/motion

> CSS-driven presence and transition primitives for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export     | Description                                                         |
| ---------- | ------------------------------------------------------------------- |
| `Presence` | Keeps children mounted until a CSS-driven leave transition finishes |

Types: `PresenceProps`, `TransitionName` (`'fade' | 'slide-up' | 'slide-down' | 'scale' | 'none'`).

## Usage

```tsx
import { Presence } from '@tarsierjs/motion';
import { createSignal } from '@tarsierjs/reactivity';

function Toast() {
  const [visible, setVisible] = createSignal(true);
  return (
    <>
      <Presence when={visible()} transition="slide-up" durationMs={200}>
        <div class="toast">Saved!</div>
      </Presence>
      <button type="button" onClick={() => setVisible(false)}>
        Hide
      </button>
    </>
  );
}
```

Props: `when` (required), `transition` (default `"fade"`), `durationMs` (default `300`), `children`,
and `respectReducedMotion` (default `true`).

## Behaviour

- When `when` is true, children render immediately with transition classes and a `data-state` /
  `data-phase` reflecting `entering`, `entered`, or `leaving` (also `data-tarsier-presence` and
  `data-transition`).
- When `when` becomes false, children receive leave classes for `durationMs` and are removed after
  the timer elapses. When `when` becomes true again during a leave, the leave is cancelled and
  children re-enter.
- `transition="none"`, `durationMs <= 0`, or `prefers-reduced-motion: reduce` (unless
  `respectReducedMotion={false}`) remove/enter children immediately without timers.
- CSS-first: no JavaScript animation loop. Timers and media-query listeners are torn down when the
  component unmounts.
- If a single intrinsic child is passed, classes/attributes are applied directly to it; otherwise a
  wrapper `<div class="tarsier-presence ...">` is rendered.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/core`
