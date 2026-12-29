---
title: Single-file components
---

# Single-file components (`.trs`)

::: warning Status: format defined, not implemented (Phase 2)
`.trs` — short for Tarsier — is Tarsier.js's own single-file component extension: code-first,
minimal, and deliberately **not** a Vue-style template/script/style split. `parseSfc()` and `compileSfc()` in
`@tarsier/compiler` are placeholders that throw "not implemented", the Vite plugin does not handle
`.trs` imports yet, and the sample files in `examples/` are not compiled.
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
import { createSignal } from '@tarsier/reactivity';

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
   (`jsxImportSource: "@tarsier/core"`) and the same `JSX` types as `.tsx` files. Conditionals and
   lists are ordinary JavaScript expressions and array methods.
4. **One optional `@style` section.** It must be the last thing in the file, start at column 0 on
   its own line, and appear at most once.
5. **Scoped styles by default.** An `@style` section applies only to the component's own elements
   (the compiler will add a generated scope attribute to the markup and rewrite selectors). Use
   `@style global` when styles must apply document-wide.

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

## Existing API surface

| Export                         | Kind     | Current state        |
| ------------------------------ | -------- | -------------------- |
| `parseSfc(source, fileName?)`  | function | Placeholder (throws) |
| `compileSfc(source, options?)` | function | Placeholder (throws) |

Types exported from `@tarsier/compiler`: `SfcDescriptor` (`code`, `style`, `fileName`),
`SfcStyleBlock` (`content`, `mode`, `loc`), `SfcStyleMode` (`"scoped" | "global"`),
`SfcSourceLocation`, `SfcCompileOptions`, and `SfcCompileResult` (`code`, `css`, `descriptor`,
`map?`).

## Planned compilation

1. `parseSfc(source, fileName?)` splits the optional trailing `@style` section from the TypeScript +
   JSX module, returning `{ code, style }` with source offsets.
2. The TypeScript compiler API erases types and compiles JSX with the automatic runtime; the default
   export is validated as the component.
3. The `@style` section is processed as CSS. For scoped styles, selectors are rewritten with a
   generated scope id; `@style global` is emitted unchanged.
4. `compileSfc(source, options?)` returns the component module (`code`) and the CSS (`css`).
5. The Vite plugin (`@tarsier/compiler/vite`) compiles `.trs` imports into component modules.

## Sample files

Uncompiled placeholder `.trs` components live in the examples:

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

- **Tarsier file icon:** `.trs` (and `.trx`, `.trm`, `.trc`) are registered with their own language
  ids and the **Tarsier logo** as their default file icon (`contributes.languages[].icon`).
- **Tarsier Icons theme:** a bundled file icon theme mapping all four extensions to the Tarsier logo
  for icon themes that don't fall back to language icons (Preferences: File Icon Theme → Tarsier
  Icons).
- **Own syntax grammars:** `source.tarsier` owns the `.trs` layout (`@style` / `@style global`
  directives and Tarsier imports) while embedding TypeScript/TSX for the code section and CSS after
  `@style`. `source.trx` handles `.trx` modules, `source.trm` handles `.trm` Markdown (YAML
  frontmatter + Markdown), and `source.trc` handles `.trc` config. The `tarsier.injection` grammar
  layers Tarsier import scopes (`@tarsier/*`, `*.trs`/`*.trx`) onto `.ts`/`.tsx` files without
  replacing VS Code's built-in TypeScript syntax. Language configuration covers brackets, comments,
  and folding.
- **Try it:** Extensions view → `...` → **Install Extension from Location…** → select
  `editors/vscode` (or open `editors/vscode` in VS Code and press F5).

It contains no runtime code: diagnostics and completions will come from `@tarsier/language-server`
once implemented. Windows Explorer file association needs an OS-level installer;
`editors/vscode/icons/tarsier.ico` is included for that purpose.

## Open design questions

- How scoped CSS is rewritten (attribute selectors vs. another strategy) and whether CSS modules
  should be supported.
- Whether TypeScript tooling resolves `.trs` imports through generated virtual modules, an
  editor language server, or both.
- Whether non-component exports from a `.trs` file (types, constants) should be encouraged or
  kept minimal; the default export is always the component.

## TODO

- [ ] Implement `parseSfc` and `compileSfc` (Phase 2).
- [ ] Add `.trs` transform support to the Vite plugin.
- [ ] Decide the scoped-style rewriting strategy.
- [ ] Scaffold editor support (for example a VS Code extension with syntax highlighting and a
      language server) once the format is stable.
