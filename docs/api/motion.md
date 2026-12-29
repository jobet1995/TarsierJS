---
title: Motion API
---

# `@jobet1995/motion` API

CSS-driven presence and transition primitives.

## Exports

| Export     | Kind      | Description                                              |
| ---------- | --------- | -------------------------------------------------------- |
| `Presence` | component | Keeps children mounted while a leave transition finishes |

## Types

- `TransitionName` — `'fade' | 'slide-up' | 'slide-down' | 'scale' | 'none'`.
- `PresenceProps` — `{ when: boolean; children?: ComponentChildren; transition? = 'fade';
durationMs? = 300; respectReducedMotion? = true }`.

## Usage

```tsx
import { Presence } from '@jobet1995/motion';
import { createSignal } from '@jobet1995/reactivity';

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

## Semantics

- When `when` is true, children render immediately with transition classes and state attributes. When
  `when` becomes false, children stay mounted with leave classes for `durationMs` and are removed
  when the timer elapses. Re-entering during a leave cancels the timer and enters again with a fresh
  DOM node.
- `transition="none"`, `durationMs <= 0`, invalid/non-finite durations (falling back to 300ms), or
  `prefers-reduced-motion: reduce` (unless `respectReducedMotion={false}`) switch states immediately
  without timers.
- Classes applied to content: `tarsier-presence`, optionally `tarsier-presence-<transition>`, plus
  phase classes `tarsier-presence-enter`, `tarsier-presence-entered`, or `tarsier-presence-leave`.
  State attributes: `data-tarsier-presence`, `data-transition`, `data-state`
  (`entering`/`entered`/`leaving`), and `data-phase`.
- A single intrinsic element child receives the classes/attributes directly (with transition duration
  merged into its `style`); otherwise a wrapper `<div>` is rendered. No JavaScript animation loop is
  used — supply your own CSS for the transition classes/attributes.
- Timers and media-query listeners are torn down on unmount; a media-query change updates reduced
  motion awareness.

## See also

- [Ecosystem modules](/advanced/ecosystem)
- [Components](/fundamentals/components)
