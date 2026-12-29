# @tarsier/compiler

> JSX and `.trs` single-file component compilation, AST transforms, static analysis, and code
> generation for Tarsier.js, built on the TypeScript compiler API.

**Status:** scaffolding only (Phase 2 priority). Every function is a typed placeholder that throws a
"not implemented" error.

## Responsibility

- `parser/` — parse TSX/TS source files
- `sfc/` — parse and compile `.trs` single-file components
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

## Single-file components (`.trs`)

`.trs` (short for Tarsier) is Tarsier.js's own single-file component extension. It is code-first and
deliberately simpler than Vue SFCs: no `<template>`/`<script>` wrappers and no compiler macros. A `.trs` file
is a TypeScript + JSX module whose default export is the component, optionally followed by one
trailing `@style` section holding CSS. Styles are scoped to the component by default; `@style global`
opts out.

```text
import { createSignal } from '@tarsier/reactivity';

export default function Counter() {
  const [count, setCount] = createSignal(0);
  return <button onClick={() => setCount((value) => value + 1)}>{count()}</button>;
}

@style
.counter { font-weight: 600; }
```

| Export                         | Kind     | Current state        |
| ------------------------------ | -------- | -------------------- |
| `parseSfc(source, fileName?)`  | function | Placeholder (throws) |
| `compileSfc(source, options?)` | function | Placeholder (throws) |

`SfcDescriptor`, `SfcStyleBlock`, `SfcStyleMode`, `SfcSourceLocation`, `SfcCompileOptions`, and
`SfcCompileResult` are exported from the package root.

The planned pipeline is: split the optional trailing `@style` section with `parseSfc`, compile the
TypeScript + JSX module with the TypeScript compiler API and the automatic JSX runtime, validate the
default export as the component, and rewrite selectors for scoped `@style` sections using a generated
scope id (`@style global` is emitted unchanged). See
`docs/fundamentals/single-file-components.md` for the format rules and open questions.

## Vite plugin

`@tarsier/compiler/vite` exports `tarsierCompilerPlugin` (and a default export). It is a placeholder
that throws when called, which means every example's `vite.config.ts` currently fails loudly when
Vite loads it. This is intentional until Phase 2. Once implemented, the plugin will also compile
`.trs` imports with `compileSfc`.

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
