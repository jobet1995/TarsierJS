# @tarsier/devtools

> Framework inspection, debugging, and performance tooling for Tarsier.js.

**Status:** scaffolding only (Phase 3 priority). Every export is a typed placeholder that throws a
"not implemented" error.

## Responsibility

- `inspector/` — top-level inspector coordinating the panels
- `component-tree/` — component hierarchy snapshots
- `signal-inspector/` — live signal snapshots and dependencies
- `performance/` — render/effect timing samples
- `timeline/` — chronological event log
- `bridge/` — connection between the runtime and devtools front-ends

## Dependencies

- `@tarsier/core`
- `@tarsier/reactivity`

The devtools are intentionally independent of `@tarsier/runtime-dom` and must stay opt-in so
applications can tree-shake them out of production builds.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```
