---
title: Compiler API
---

# `@tarsierjs/compiler` API

`@tarsierjs/compiler` is built on the TypeScript compiler API. It parses and transforms TypeScript and
JSX, analyses static/dynamic JSX, compiles `.trs` single-file components, and ships a Vite plugin.

## Exports

| Export                | Summary                                                                                                                                                                                                                                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `parseSourceFile`     | `parseSourceFile(sourceText, fileName = 'module.tsx'): ts.SourceFile` — parses with the TypeScript compiler API. `.tsx`/`.trs`/`.trx` use TSX, `.jsx` uses JSX, `.js`/`.mjs`/`.cjs` use JS, others TS.                                                                                                               |
| `transformTypeScript` | Erases TypeScript-only syntax and returns a re-parsed `SourceFile`, preserving JSX (`jsx: Preserve`; target ES2022, module ESNext unless overridden by compiler options).                                                                                                                                            |
| `transformJsx`        | Lowers JSX to automatic-runtime calls (`jsx`/`jsxs`, or `jsxDEV` when `development: true`). `jsxImportSource` defaults to `@tarsierjs/core` (resolving to `/jsx-runtime` or `/jsx-dev-runtime`).                                                                                                                     |
| `analyzeStaticJsx`    | Returns `{ staticNodeCount, dynamicNodeCount }` by conservatively classifying intrinsic/fragment JSX subtrees; components, spreads, and runtime expressions are dynamic.                                                                                                                                             |
| `isDynamicExpression` | Conservatively returns `true` for expressions that must stay reactive. Literals, `undefined`, `true`/`false`/`null`, literal-only unary/binary/conditional/array/object/template expressions are static (`false`); calls, member access, identifiers other than `undefined`, and unknown nodes are dynamic (`true`). |
| `generateCode`        | Prints a `SourceFile` as ESM JavaScript with an inline base64 source map. Lowers TypeScript and JSX with the automatic runtime (`jsxImportSource` default `@tarsierjs/core`, `development` default `false`).                                                                                                         |
| `formatDiagnostic`    | Formats `{ severity, code, message, fileName?, start?, length? }` as `severity code: message at fileName:start+length` (location omitted when `fileName` is absent).                                                                                                                                                 |
| `parseSfc`            | Splits a `.trs` file into its TypeScript + JSX module and optional `@style` block. See [Single-file components](#single-file-components).                                                                                                                                                                            |
| `compileSfc`          | Compiles a `.trs` file into an ESM component module, optional scoped/global CSS, descriptor, and source map. Requires a default export.                                                                                                                                                                              |

## Reactive JSX thunk transform

The compiler's internal reactive JSX transformer wraps dynamic expressions in intrinsic JSX
attributes and intrinsic/fragment children as zero-argument arrows (`() => expression`). It skips
`ref`, `key`, event handler props (`on` followed by an uppercase letter), JSX element/fragment
expressions, and expressions classified static by `isDynamicExpression`. `compileSfc` and the Vite
plugin apply this transform for JSX files; `transformJsx` and `generateCode` are plain
automatic-runtime lowerings without thunks. The DOM renderer consumes these thunks as fine-grained
bindings, so dynamic attributes and children update without re-running the component.

## Vite plugin subpath

`@tarsierjs/compiler/vite` exports `tarsierCompilerPlugin` (named and default):

```ts
import { tarsierCompilerPlugin } from '@tarsierjs/compiler/vite';

export default defineConfig({ plugins: [tarsierCompilerPlugin()] });
```

Options: `jsxImportSource` (default `@tarsierjs/core`) and `development` (defaults to
`config.command === 'serve'` unless set).

The plugin runs with `enforce: 'pre'`, skips ids containing `\0` or `?` and `node_modules`, and
handles `.trs`, `.trx`, `.tsx`, and `.trc`:

- `.trs` is compiled with `compileSfc` (dev runtime when `development`). If CSS is produced, the
  plugin appends `import "<id>?tarsier-style.css"`; `resolveId`/`load` serve that virtual module from
  an in-memory CSS map.
- `.trx` and `.tsx` are compiled to ESM with source maps and the reactive JSX thunk transform.
- `.trc` is compiled to ESM with source maps without the reactive thunk transform.

## Single-file components

`.trs` files are code-first: a TypeScript + JSX module whose default export is the component, with
one optional trailing `@style` section (scoped by default; `@style global` opts out). See
[Single-file components](/fundamentals/single-file-components) for the format.

### `parseSfc(source, fileName = 'Component.trs')`

- Scans for the single trailing `@style` or `@style global` marker line. The marker must start at
  column 0 on its own line; it is an error if it is indented, has other text (`@style scoped`), or
  appears more than once.
- Returns `{ fileName, code, style }`. `code` is the source before the marker with trailing newlines
  trimmed; `style` is `{ content, mode, loc }` with `mode` `"scoped"` or `"global"`, or `null` when
  no marker is present.

### `compileSfc(source, options?)`

Options: `fileName` (default `Component.trs`), `dev` (emit `jsxDEV` via
`@tarsierjs/core/jsx-dev-runtime`), `scopeId`, and `jsxImportSource` (default `@tarsierjs/core`).

1. Validates that the module has a default export; throws a clear error otherwise.
2. Applies the reactive JSX thunk transform and, for scoped styles, adds
   `data-tarsier-scope="<scopeId>"` to intrinsic JSX elements (unless already present).
3. Compiles with the TypeScript compiler API (ES2022/ESNext, automatic JSX runtime, source maps).
4. Produces CSS: `null` without a style block, unchanged for `@style global`, or rewritten by
   `scopeCss` for scoped styles.
5. Returns `{ code, css, descriptor, map? }` (source map parsed from the transpiler output).

Scoped CSS rewrites selectors to `selector[data-tarsier-scope="<scopeId>"]`, placing the attribute
before pseudo-elements (`::before`, legacy `:before`, etc.) and preserving selector lists. Nested
at-rules (`@media`, `@supports`, `@container`, `@layer`, `@document`, `@scope`, `@starting-style`)
are scoped recursively; other at-rules such as `@keyframes` are left untouched. `scopeId` is
sanitized to `[A-Za-z0-9_-]` or generated from the file name and source.

## Types

`CompilerAst`, `TransformOptions`, `StaticAnalysisResult`, `CompilerDiagnostic`,
`DiagnosticSeverity`, and `TarsierPluginOptions` are exported from the package root.

SFC types: `SfcDescriptor`, `SfcStyleBlock`, `SfcStyleMode`, `SfcSourceLocation`,
`SfcCompileOptions`, and `SfcCompileResult`.

## Approach

The compiler uses the TypeScript compiler API for parsing, transforms, and printing instead of
reimplementing a parser or type checker. JSX optimisations (static/dynamic classification and
reactive thunks) are deliberately conservative.
