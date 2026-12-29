# @tarsier/testing

> Testing utilities and matchers for Tarsier.js components and applications.

**Status:** scaffolding only (Phase 3 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `render.ts` — mount a component into a happy-dom test container
- `cleanup.ts` — unmount everything mounted through `render`
- `screen.ts` — queries bound to the current container (`screen` is a placeholder object)
- `events.ts` — `fireEvent` / `click` helpers
- `matchers.ts` — `TarsierMatchers` type for future Vitest `expect.extend` matchers

## Testing stack

The repository uses **Vitest** with **Happy DOM** (configured in the root `vitest.config.ts`).
`screen` and the custom matchers are not wired to Vitest yet; `matchers.ts` only declares the
planned matcher names.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/core`
- `@tarsier/runtime-dom`
