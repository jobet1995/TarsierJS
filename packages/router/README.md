# @tarsier/router

> Client-side routing for Tarsier.js applications.

**Status:** scaffolding only (Phase 3 priority). Every export is a typed placeholder that throws a
"not implemented" error. No routing behaviour exists yet.

## Responsibility

- `routes/` — route records, `defineRoutes`, and `matchRoute`
- `router/` — `createRouter` and router instance types
- `navigation/` — `navigate`, history adapter, and navigation guards
- `components/` — `Link` and `RouterView` component placeholders
- `utilities/` — path and query-string parsing placeholders

## Dependency rules

- Depends on `@tarsier/core` and `@tarsier/runtime-dom` (browser routing is a runtime-dom concern).
- Must not be imported by `@tarsier/core`, `@tarsier/reactivity`, or `@tarsier/server-renderer`.

The current source files only use types from `@tarsier/core` and the JSX runtime; browser history
integration and DOM rendering arrive in Phase 3.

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
