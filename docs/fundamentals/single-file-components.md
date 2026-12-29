---
title: Single-file components
---

# Single-file components (`.trs`)

::: tip Status: implemented
`.trs` — short for Tarsier — is Tarsier.js's own single-file component extension: code-first,
minimal, and deliberately **not** a Vue-style template/script/style split. `parseSfc()` and
`compileSfc()` in `@jobet1995/compiler` compile `.trs` files, and the Vite plugin handles `.trs`
imports (including virtual CSS imports) in development and builds.
:::

Tarsier.js keeps single-file components simple: **one file, one component function, one optional
style section.**

- The file is an ordinary **TypeScript + JSX module**.
- Its **default export** is the component.
- **Props are function parameters.** No `defineProps` macro, no `<script setup>`.
- One optional trailing **`@style`** section holds CSS. It is **scoped to the component by
  default**; `@style global` opts out.

There is no template wrapper, no script wrapper, no directive prefixes, and no compiler macros.
What you already know from TypeScript and JSX is all you need.

## Anatomy

```text
import { createSignal } from '@jobet1995/reactivity';

export default function Counter() {
  const [count, setCount] = createSignal(0);

  return (
    <button class="counter" type="button" onClick={() => setCount((value) => value + 1)}>
      Count: {count()}
    </button>
  );
}

@style
.counter {
  padding: 0.5rem 0.9rem;
  border-radius: 0.5rem;
  font-weight: 600;
}
```

Everything before `@style` is a normal TypeScript module with JSX. Everything after it is CSS.

## The rules

1. **Code first.** The top of the file is a TypeScript + JSX module. Import what you need, write
   typed functions, and `export default` the component.
2. **Props are parameters.** Type them directly on the component function:

   ```tsx
   interface BadgeProps {
     readonly label: string;
     readonly tone?: 'neutral' | 'accent';
   }

   export default function Badge(props: BadgeProps) {
     return <span class={props.tone ?? 'neutral'}>{props.label}</span>;
   }
   ```

   Note that inside a `.trs` file these lines belong at the top of the file, before `@style`.

3. **No new template language.** JSX is the only markup syntax, using the same automatic runtime
   (`jsxImportSource: "@jobet1995/core"`) and the same `JSX` types as `.tsx` files. Conditionals and
   lists are ordinary JavaScript expressions and array methods.
4. **One optional `@style` section.** It must be the last thing in the file, start at column 0 on
   its own line, and appear at most once.
5. **Scoped styles by default.** An `@style` section applies only to the component's own elements:
   the compiler adds a `data-tarsier-scope` attribute to intrinsic JSX elements and rewrites CSS
   selectors to match it. Use `@style global` when styles must apply document-wide.

```text
@style global
body {
  margin: 0;
}
```

A file has zero or one `@style` section: either `@style` (scoped) or `@style global`.

## Not a Vue clone

| Concern    | Tarsier `.trs`                                            | Vue `.vue`                                   |
| ---------- | --------------------------------------------------------- | -------------------------------------------- |
| Markup     | JSX returned from the component function                  | Separate `<template>` HTML block             |
| Logic      | Ordinary TypeScript module                                | Separate `<script>` / `<script setup>` block |
| Props      | Typed function parameters                                 | `defineProps` compiler macro                 |
| Directives | None — plain JavaScript expressions                       | `v-if`, `v-for`, `v-model`, …                |
| Styles     | One optional trailing `@style` section, scoped by default | `<style>` block(s) with `scoped` modifiers   |

Tarsier borrows the _idea_ of co-locating a component's styles with its code, then removes
everything else that a single-file format usually adds.

## API surface

| Export                         | Kind     | Summary                                                                                                                     |
| ------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `parseSfc(source, fileName?)`  | function | Splits the optional trailing `@style` section and returns `SfcDescriptor` (`fileName`, `code`, `style`).                    |
| `compileSfc(source, options?)` | function | Compiles the component module, optional CSS, descriptor, and source map into `SfcCompileResult`. Requires a default export. |

Types exported from `@jobet1995/compiler`: `SfcDescriptor` (`code`, `style`, `fileName`),
`SfcStyleBlock` (`content`, `mode`, `loc`), `SfcStyleMode` (`"scoped" | "global"`),
`SfcSourceLocation`, `SfcCompileOptions`, and `SfcCompileResult` (`code`, `css`, `descriptor`,
`map?`).

## How compilation works

1. `parseSfc(source, fileName?)` splits the optional trailing `@style` section from the TypeScript +
   JSX module. The marker line must start at column 0 and be exactly `@style` or `@style global`;
   indented markers, other text, and multiple markers throw errors. It returns `{ fileName, code,
style }` with source offsets for the CSS content.
2. `compileSfc(source, options?)` validates that the module has a default export.
3. The TypeScript compiler API erases types and compiles JSX with the automatic runtime
   (`jsxImportSource` defaults to `@jobet1995/core`; `dev: true` emits `jsxDEV`). Dynamic expressions in
   intrinsic JSX are wrapped in reactive thunks so the DOM renderer can update them individually.
4. For scoped styles, intrinsic JSX elements receive `data-tarsier-scope="<scopeId>"` and selectors
   are rewritten to `[data-tarsier-scope="<scopeId>"]` (before pseudo-elements). Nested at-rules such
   as `@media`, `@supports`, `@container`, `@layer`, `@document`, `@scope`, and `@starting-style` are
   rewritten recursively; `@keyframes` and other non-nested at-rules are left untouched. `@style
global` is emitted unchanged.
5. `compileSfc` returns `{ code, css, descriptor, map? }`: the compiled ESM module, CSS or `null`,
   the parsed descriptor, and the parsed source map.
6. The Vite plugin (`@jobet1995/compiler/vite`) compiles `.trs` imports through `compileSfc`, appends a
   virtual `?tarsier-style.css` import when CSS is present, and serves that CSS from memory. It also
   compiles `.trx`, `.tsx`, and `.trc` modules. See the [Compiler API](/api/compiler) for options and
   details.

## Sample files

Sample `.trs` components live in the examples and are compiled by the Vite plugin:

- `examples/counter/src/components/Counter.trs`
- `examples/todo/src/components/TodoItem.trs`
- `examples/cms/src/components/PostCard.trs`

## Other Tarsier file types

- `.trx` — Tarsier module: TypeScript + JSX app files without styles (`app.trx`, `main.trx`).
- `.trm` — Tarsier Markdown: `.trm` content files with YAML frontmatter for CMS collections.
- `.trc` — Tarsier config: `tarsier.config.trc`, a TypeScript module with a default export.

See [File types](/guide/file-types) for the full extension family and its tooling status.

## Editor support (VS Code)

`editors/vscode` contains a declarative VS Code extension for all four Tarsier file types:

- **Per-extension Tarsier logos:** `.trs` (amber `<>`), `.trx` (sky-blue `{}`), `.trm` (mint `#`),
  and `.trc` (violet sliders) are registered with their own language ids and logos as their default
  file icons (`contributes.languages[].icon` → `trs.png`, `trx.png`, `trm.png`, `trc.png`).
- **Tarsier Icons theme:** a bundled file icon theme mapping each of the four extensions to its own
  SVG logo (`trs.svg`, `trx.svg`, `trm.svg`, `trc.svg`) for icon themes that don't fall back to
  language icons (Preferences: File Icon Theme → Tarsier Icons).
- **Own syntax grammars:** `source.tarsier` owns the `.trs` layout (`@style` / `@style global`
  directives) while embedding TypeScript/TSX for the code section and CSS after `@style`.
  `source.trx` handles `.trx` modules (embedded TSX), `source.trm` handles `.trm` Markdown (YAML
  frontmatter + Markdown), and `source.trc` handles `.trc` config (embedded TypeScript). The
  `tarsier.injection` and `tarsier.export-injection` grammars layer Tarsier scopes onto import and
  re-export specifiers (`@jobet1995/*`, `*.trs`/`*.trx`) across `.ts`, `.tsx`, `.trs`, `.trx`, and
  `.trc` without replacing VS Code's built-in TypeScript/TSX syntax. Language configuration covers
  brackets, comments, and folding.
- **Try it:** Extensions view → `...` → **Install Extension from Location…** → select
  `editors/vscode` (or open `editors/vscode` in VS Code and press F5).

The extension is declarative (icons, grammars, and language configuration) and contains no runtime
code. Windows Explorer file association needs an OS-level installer; per-extension `.ico` assets
(`trs.ico`, `trx.ico`, `trm.ico`, `trc.ico`) and the primary `tarsier.ico` are included for that
purpose.

## Current limits and notes

- Scoped styles use `data-tarsier-scope` attribute selectors; CSS modules are not implemented.
- The compiler requires a default export; additional named exports (types, constants) are passed
  through.
- TypeScript tooling for `.trs` imports is provided by the Vite compiler plugin; the VS Code
  extension remains syntax and icon support.
