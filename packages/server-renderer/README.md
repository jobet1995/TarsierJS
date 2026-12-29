# @tarsier/server-renderer

> Platform-neutral server-side rendering and hydration support for Tarsier.js.

**Status:** scaffolding only (Phase 4 priority — intentionally left untouched while the foundation,
compiler, and developer-experience packages are built). Every export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `renderToString` / `renderToStream` — string and streaming SSR entry points
- `escapeHtml` — HTML escaping helper
- `serializeState` — embeddable state serialisation
- `hydration/` — `hydrate` and hydration option/handle types

## Platform neutrality

This package depends only on `@tarsier/core` and must never import `@tarsier/runtime-dom` or rely on
browser-only DOM APIs. Its TypeScript configuration deliberately omits the `DOM` library, and
`@tarsier/core`'s root entry point exports DOM-free types so SSR builds stay clean. Hydration targets
are typed as `unknown` and will be validated by platform adapters once Phase 4 begins.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/core`
