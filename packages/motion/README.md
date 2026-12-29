# @tarsier/motion

> CSS-driven presence and transition primitives for Tarsier.js interfaces.

**Status:** scaffolding only (Phase 6 priority). `Presence` is a typed placeholder that throws when
rendered.

```text
<Presence when={visible} transition="fade">
  <p>Saved.</p>
</Presence>
```

## Existing exports

| Export     | Kind      | Current state        |
| ---------- | --------- | -------------------- |
| `Presence` | component | Throws when rendered |

Types: `PresenceProps`, `TransitionName`.

## Design notes

- **CSS-first:** transitions use CSS classes/attributes applied by `@tarsier/runtime-dom`; there is
  no JavaScript animation loop by default. A spring/tween helper can be added later if needed.
- `Presence` keeps children mounted while a leave transition finishes, then unmounts them.
- `respectReducedMotion` defaults to true and disables transitions when the user prefers reduced
  motion.
- Future additions: `Transition` presets, list move transitions, and shared element transitions
  (design TBD).

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/core`
