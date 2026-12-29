# @tarsier/core

> Public framework APIs, components, automatic JSX runtime, context, and application interfaces for
> Tarsier.js.

**Status:** scaffolding only (Phase 1 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- Application factory and the platform-neutral `RendererAdapter` boundary (`app/`)
- Component and element types (`component/`, `types/`)
- Automatic JSX runtime entry points (`jsx-runtime/`, `jsx-dev-runtime/`)
- Context creation and lookup placeholders (`context/`)
- Lifecycle hooks (`lifecycle/`)
- Public ownership re-exports (`ownership/`)

### Ownership rule

`@tarsier/reactivity` owns the authoritative ownership and cleanup implementation. This package's
`src/ownership/index.ts` only re-exports `createRoot`, `getOwner`, `runWithOwner`, `onCleanup`, and
`Owner` from `@tarsier/reactivity`. Do not add a second ownership or cleanup implementation here.

### Platform boundary

Core never imports `@tarsier/runtime-dom` or any browser-only runtime API. `createApp` receives a
`RendererAdapter` and an opaque container through `AppOptions`; `@tarsier/runtime-dom` supplies the
browser adapter, and the application entry point composes the two.

## JSX configuration

Tarsier.js uses the automatic JSX runtime. Configure TypeScript (and compatible tooling) with:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@tarsier/core"
  }
}
```

The package exposes two runtime subpaths:

- `@tarsier/core/jsx-runtime` — exports `jsx`, `jsxs`, `Fragment`, and the scoped `JSX` namespace
- `@tarsier/core/jsx-dev-runtime` — exports `jsxDEV`, `Fragment`, and the scoped `JSX` namespace

The `JSX` namespace is exported from the runtime module rather than declared globally, so Tarsier.js
JSX types can coexist with other JSX libraries. Intrinsic HTML and SVG elements are derived from
TypeScript's `HTMLElementTagNameMap` and `SVGElementTagNameMap`, with dedicated attribute interfaces
for common tags.

`src/types/jsx.d.ts` mirrors the scoped namespace globally for tools that expect a global `JSX`
namespace. It is a source-only bridge: `tsc` does not emit declaration inputs, so the published
types come from `src/jsx-runtime/index.ts`.

> Note: the JSX factories currently throw "not implemented" errors. Ordinary JSX expressions are
> **not** reactive yet, and nothing in this package renders to the DOM.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/reactivity`

Core must not depend on `@tarsier/runtime-dom`, `@tarsier/compiler`, or any other higher-level
Tarsier.js package.
