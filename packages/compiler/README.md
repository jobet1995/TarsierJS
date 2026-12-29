# @tarsier/compiler

> JSX compilation, AST transforms, static analysis, and code generation for Tarsier.js, built on the
> TypeScript compiler API.

**Status:** scaffolding only (Phase 2 priority). Every function is a typed placeholder that throws a
"not implemented" error.

## Responsibility

- `parser/` — parse TSX/TS source files
- `ast/` — AST wrapper types and (later) Tarsier-specific node helpers
- `transform/` — TypeScript erasure and JSX lowering
- `optimize/` — static/dynamic JSX classification for future fine-grained output
- `codegen/` — printing transformed modules
- `plugins/` — the Vite plugin exposed as `@tarsier/compiler/vite`
- `diagnostics/` — compiler diagnostic types and formatting

## Approach

The compiler is intentionally planned around the **TypeScript compiler API** (`typescript`):

- Parsing and TSX syntax use TypeScript's parser instead of a custom parser.
- JSX and TypeScript transforms use TypeScript's AST and factory/printer APIs.
- Custom JSX optimisation (static hoisting, fine-grained bindings) is introduced incrementally once
  the foundation packages exist.

`@tarsier/compiler` does **not** implement the runtime. Ordinary JSX expressions are not reactive
until the compiler and runtime designs are implemented together.

## Vite plugin

`@tarsier/compiler/vite` exports `tarsierCompilerPlugin` (and a default export). It is a placeholder
that throws when called, which means every example's `vite.config.ts` currently fails loudly when
Vite loads it. This is intentional until Phase 2.

`vite` is an optional peer dependency: the main `@tarsier/compiler` entry point does not require it.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `typescript` (`~6.0.3`, direct dependency; the compiler API version is pinned while the toolchain
  stays on TypeScript 6.x, because `typescript-eslint` does not yet accept TypeScript 7)
- `vite` (optional peer, for the Vite plugin types)
