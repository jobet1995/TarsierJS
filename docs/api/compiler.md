---
title: Compiler API
---

# `@tarsier/compiler` API

::: warning Status: scaffolding (Phase 2)
`@tarsier/compiler` is a structural placeholder. Every transform function throws "not implemented",
and the Vite plugin throws when Vite loads an example configuration.
:::

## Planned exports

| Export                | Kind     | Current state        |
| --------------------- | -------- | -------------------- |
| `parseSourceFile`     | function | Placeholder (throws) |
| `parseSfc`            | function | Placeholder (throws) |
| `compileSfc`          | function | Placeholder (throws) |
| `transformJsx`        | function | Placeholder (throws) |
| `transformTypeScript` | function | Placeholder (throws) |
| `analyzeStaticJsx`    | function | Placeholder (throws) |
| `isDynamicExpression` | function | Placeholder (throws) |
| `generateCode`        | function | Placeholder (throws) |
| `formatDiagnostic`    | function | Placeholder (throws) |

## Vite plugin subpath

`@tarsier/compiler/vite` exports `tarsierCompilerPlugin` (named and default). It is a placeholder
that throws when called; each example's `vite.config.ts` calls it, so `vite` stops with a clear
"not implemented" error until Phase 2.

## Single-file components

`.trs` files are code-first: a TypeScript + JSX module whose default export is the component,
with one optional trailing `@style` section (scoped by default; `@style global` opts out).

- `parseSfc(source, fileName?)` splits the file into `code` and `style` in an `SfcDescriptor`.
- `compileSfc(source, options?)` compiles the module and CSS into an `SfcCompileResult`.

Both throw until Phase 2. See [Single-file components](/fundamentals/single-file-components) for the
file format.

## Types

`CompilerAst`, `TransformOptions`, `StaticAnalysisResult`, `CompilerDiagnostic`,
`DiagnosticSeverity`, and `TarsierPluginOptions` are exported from the package root.

SFC types: `SfcDescriptor`, `SfcStyleBlock`, `SfcStyleMode`, `SfcSourceLocation`,
`SfcCompileOptions`, and `SfcCompileResult`.

## Approach

The compiler is planned around the TypeScript compiler API: parse and transform with TypeScript's
AST and printer instead of recreating a parser or type checker. Custom JSX optimisations are meant
to be introduced incrementally and conservatively.

## TODO

- [ ] Implement parsing, transforms, analysis, and codegen (Phase 2).
- [ ] Wire the Vite plugin into the examples and remove the intentional config-time error.
- [ ] Document supported compiler options once they are stable.
