---
title: File types
---

# Tarsier file types

Tarsier.js projects use their own file extensions for framework files, while standard TypeScript and
Markdown files remain fully supported wherever they make sense.

| Logo                                                                | Extension | Name              | Syntax                                               | Purpose                                                           |
| ------------------------------------------------------------------- | --------- | ----------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| <img src="/logos/trs.svg" width="44" height="44" alt=".trs logo" /> | `.trs`    | Tarsier component | TypeScript + JSX, optional trailing `@style` section | Single-file components with optional scoped CSS                   |
| <img src="/logos/trx.svg" width="44" height="44" alt=".trx logo" /> | `.trx`    | Tarsier module    | TypeScript + JSX                                     | App entry (`main.trx`), app shell (`app.trx`), shared JSX modules |
| <img src="/logos/trm.svg" width="44" height="44" alt=".trm logo" /> | `.trm`    | Tarsier Markdown  | Markdown + optional YAML frontmatter                 | CMS content collections (posts, pages, authors)                   |
| <img src="/logos/trc.svg" width="44" height="44" alt=".trc logo" /> | `.trc`    | Tarsier config    | TypeScript module with a default export              | Project configuration (`tarsier.config.trc`)                      |

Each file type has its own Tarsier family logo sharing the tarsier mascot and midnight-navy badge,
with a distinct accent colour, glyph, and ribbon: `.trs` amber `<>` (component), `.trx` sky-blue
`{}` (module), `.trm` mint `#` (Markdown content), and `.trc` violet sliders (config). The VS Code
extension uses these as both language icons and file icon theme icons.

## Different by design

- **Next.js / React** use standard `.tsx` / `.jsx` files for components; Tarsier components use
  `.trs`.
- **Vue** components use `.vue` single-file components with `<template>`, `<script>`, and `<style>`
  blocks; Tarsier's `.trs` is a code-first TypeScript + JSX module with one optional `@style`
  section.
- **Tarsier.js** extends its own naming across the framework: `.trs` components, `.trx` app
  modules, `.trm` Markdown content, and `.trc` config. Standard `.ts` / `.tsx` files remain
  supported for utilities, tests, and Vite config.

## Project layout

```text
my-app/
├── content/
│   └── posts/
│       └── hello-tarsier.trm
├── src/
│   ├── app.trx
│   ├── main.trx
│   └── components/
│       └── Counter.trs
├── tarsier.config.trc
├── index.html
├── package.json
└── tsconfig.json
```

## `.trx` — Tarsier modules

`.trx` files are TypeScript + JSX modules for application code that does not need a `@style`
section: the browser entry, the app shell, and shared JSX modules. The syntax is identical to
`.tsx`; only the extension is Tarsier's.

```tsx
// src/app.trx
import type { JSX } from '@tarsier/core/jsx-runtime';

export function App(): JSX.Element {
  return <main>See changes. React instantly.</main>;
}
```

Use [`.trs`](/fundamentals/single-file-components) when a component has co-located styles (or when
you want the single-file convention); use `.trx` for app-level modules and plain JSX code.

## `.trm` — Tarsier Markdown content

`.trm` files are Markdown files with optional YAML frontmatter, used by CMS-like collections under
`content/` (`content/posts/*.trm`, `content/pages/*.trm`, …). The syntax is standard Markdown.
Plain `.md` files are also accepted by the content loader for compatibility.

```md
---
title: Hello, Tarsier.js
description: Introducing the framework.
tags:
  - announcement
---

# Hello, Tarsier.js

Markdown body...
```

## `.trc` — Tarsier config

`tarsier.config.trc` is a TypeScript module whose default export is the project configuration.
`tarsier create` scaffolds it for new projects; loading it directly in CLI commands is still
planned (commands currently configure Vite through the Tarsier Vite plugin).

```ts
// tarsier.config.trc
export default {
  app: {
    entry: 'src/main.trx',
  },
  compiler: {
    jsxImportSource: '@tarsier/core',
  },
};
```

`vite.config.ts` remains Vite's own configuration file; Vite-specific options do not belong in
`.trc`.

## Standard files stay standard

- Framework packages in this repository remain `.ts` (and `.tsx` for tests/fixtures) so `tsc`, npm,
  and editors keep working.
- `.ts` / `.tsx` modules are still supported in applications: shared utilities, tests,
  `vite.config.ts`, and plain TSX components.
- `.md` files remain standard Markdown (documentation, READMEs) and are accepted as content entries.
- Tarsier-specific syntax is layered on TypeScript: `.trs`, `.trx`, and `.trc` use TypeScript
  syntax, and `.trm` uses Markdown.

## Tooling status

| Area                                | Status                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VS Code icons + grammars            | Available in `editors/vscode`: all four extensions get their own Tarsier family logo, their own language ids, and grammars (`source.tarsier`, `source.trx`, `source.trm`, `source.trc`), plus `tarsier.injection` / `tarsier.export-injection` for Tarsier import and re-export specifiers across `.ts`, `.tsx`, `.trs`, `.trx`, and `.trc` |
| Compiler (`@tarsier/compiler`)      | Implemented: `parseSfc`/`compileSfc` with scoped CSS, automatic JSX/TS transforms, reactive thunk transform, static analysis, and the Vite plugin for `.trs`, `.trx`, `.tsx`, and `.trc` (with virtual CSS modules)                                                                                                                         |
| Content loader (`@tarsier/content`) | Implemented: `loadContent` discovers `.trm` (and `.md`) entries in collections, parses frontmatter, compiles Markdown, validates schemas, queries entries, and builds a search index                                                                                                                                                        |
| CLI (`@tarsier/cli`)                | Implemented: `tarsier create` scaffolds projects with `.trx`/`.trs`/`.trc` files; `dev`, `build`, `preview`, `check`, and `generate` commands work. Loading `tarsier.config.trc` directly is still planned                                                                                                                                  |
| Plain `tsc`                         | Checks `.ts` / `.tsx` only; `.trs`, `.trx`, and `.trc` are compiled by `@tarsier/compiler`/the Vite plugin, and `.trm` is handled by the content loader                                                                                                                                                                                     |

## TODO

- [ ] Add `tarsier.config.trc` loading to `@tarsier/cli` commands.
- [ ] Add grammar fixtures and automated TextMate grammar tests.
