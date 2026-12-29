---
title: File types
---

# Tarsier file types

Tarsier.js projects use their own file extensions for framework files, while standard TypeScript and
Markdown files remain fully supported wherever they make sense.

| Extension | Name              | Syntax                                               | Purpose                                                           |
| --------- | ----------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| `.trs`    | Tarsier component | TypeScript + JSX, optional trailing `@style` section | Single-file components with optional scoped CSS                   |
| `.trx`    | Tarsier module    | TypeScript + JSX                                     | App entry (`main.trx`), app shell (`app.trx`), shared JSX modules |
| `.trm`    | Tarsier Markdown  | Markdown + optional YAML frontmatter                 | CMS content collections (posts, pages, authors)                   |
| `.trc`    | Tarsier config    | TypeScript module with a default export              | Project configuration (`tarsier.config.trc`)                      |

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

`tarsier.config.trc` is a TypeScript module whose default export is the project configuration. It
is intended to be loaded by `@tarsier/cli` (config loader planned).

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

| Area                                | Status                                                                                                                                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| VS Code icons + grammars            | Available in `editors/vscode`: all four extensions get the Tarsier file icon, their own language ids, and grammars (`source.tarsier`, `source.trx`, `source.trm`, `source.trc`), plus `tarsier.injection` for `.ts` / `.tsx` imports |
| Compiler (`@tarsier/compiler`)      | Planned: `.trs`, `.trx`, and `.trc` parsing/compilation and the Vite transform (currently placeholders)                                                                                                                              |
| Content loader (`@tarsier/content`) | Planned: discover `.trm` (and `.md`) entries in collections (currently placeholder)                                                                                                                                                  |
| CLI (`@tarsier/cli`)                | Planned: load `tarsier.config.trc` (currently placeholder)                                                                                                                                                                           |
| Plain `tsc`                         | Checks `.ts` / `.tsx` only; `.trs`, `.trx`, `.trm`, and `.trc` await Tarsier tooling                                                                                                                                                 |

## TODO

- [ ] Implement `.trs`, `.trx`, and `.trc` handling in `@tarsier/compiler` and the Vite plugin.
- [ ] Implement `.trm` discovery in `@tarsier/content`.
- [ ] Implement `tarsier.config.trc` loading in `@tarsier/cli`.
- [ ] Add grammar fixtures and automated TextMate grammar tests.
