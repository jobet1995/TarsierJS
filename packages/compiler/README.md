# @jobet1995/compiler

> TypeScript compiler API transforms, `.trs` single-file components, reactive JSX bindings, and the
> Tarsier Vite plugin.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                | Description                                                                |
| --------------------- | -------------------------------------------------------------------------- |
| `parseSourceFile`     | Parses TypeScript/TSX source with the TypeScript compiler API              |
| `parseSfc`            | Splits a `.trs` file into TypeScript module code and optional `@style` CSS |
| `compileSfc`          | Compiles a `.trs` component (TS erasure, JSX lowering, scoped CSS, thunks) |
| `transformJsx`        | Lowers JSX to automatic runtime calls (`jsx`/`jsxs`/`Fragment`)            |
| `transformTypeScript` | Erases TypeScript syntax via `transpileModule`                             |
| `analyzeStaticJsx`    | Conservatively classifies static/dynamic JSX regions                       |
| `isDynamicExpression` | Reports whether an expression must stay as a reactive binding              |
| `generateCode`        | Emits code with inline source maps and diagnostics helpers                 |
| `formatDiagnostic`    | Formats compiler diagnostics for CLI/editor output                         |

Vite subpath (`@jobet1995/compiler/vite`):

- `tarsierCompilerPlugin(options?)` (also the default export) handles `.trs`, `.trx`, `.tsx`, and
  `.trc`, serves `.trs` styles through a `?tarsier-style.css` virtual module, injects
  `data-tarsier-scope` attributes, rewrites scoped selectors, and applies the reactive thunk
  transform to `.trs`/`.trx`/`.tsx`.

Compilation is powered by the TypeScript compiler API (`typescript` is a runtime dependency). The
compiler never changes TS/TSX syntax: `.trs`/`.trx`/`.trc` remain TypeScript + JSX modules, and
plain `.ts`/`.tsx` files keep their normal syntax.

## Usage

```ts
import { compileSfc, parseSfc } from '@jobet1995/compiler';

const { code, style } = parseSfc(source, 'Counter.trs');
const output = compileSfc(source, { fileName: 'Counter.trs', dev: true });
```

```ts
// vite.config.ts
import { tarsierCompilerPlugin } from '@jobet1995/compiler/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [tarsierCompilerPlugin()] });
```

`.trs` rules: at most one `@style` section, it must be the last section and start at column 0 on its
own line; `@style global` opts out of scoping. The module must have a default export. Diagnostics
report structured errors with file names and ranges.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `typescript` (`~6.0.3`)
