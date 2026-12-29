<p align="center">
  <img src="docs/public/logo.svg" width="128" height="128" alt="Tarsier.js logo" />
</p>

# Tarsier.js

**See changes. React instantly.**

Tarsier.js is a TypeScript-first **full-stack framework** inspired by the Philippine tarsier. It is
designed to cover the whole application stack:

- **Browser UI:** **fine-grained reactivity** and **direct DOM rendering**. Instead of diffing a
  virtual DOM tree, Tarsier.js is meant to track the exact reactive state each DOM binding reads
  and update only the affected nodes.
- **Compilation:** JSX and TypeScript transforms built on the TypeScript compiler API, code-first
  `.trs` single-file components (TypeScript + JSX with one optional `@style` section), and a Vite
  plugin.
- **Routing:** client-side routing with route matching, navigation guards, history integration, and
  navigation components.
- **Content (CMS):** content is organised the way a CMS organises it â€” collections of Markdown
  files with frontmatter, typed schemas, and queryable entries (`@tarsier/content`).
- **Data:** typed REST and GraphQL clients with a shared request cache for server rendering and
  browser code (`@tarsier/data`).
- **Tooling:** project scaffolding and dev commands (`@tarsier/cli`), framework inspection
  (`@tarsier/devtools`), and testing utilities (`@tarsier/testing`).
- **Server:** platform-neutral server-side rendering (string and streaming) with hydration
  (`@tarsier/server-renderer`), kept free of browser-only APIs.

> ## âš ï¸ Project status: initial scaffolding
>
> **No layer of the stack is implemented yet.** This repository contains the monorepo folder
> structure, workspace manifests, strict TypeScript configuration, placeholder source modules,
> placeholder tests, documentation pages, example shells, and tooling configuration.
>
> - The full stack â€” browser UI, compiler, router, CMS-like Markdown content, REST/GraphQL data,
>   CLI, devtools, testing, and SSR/hydration â€” is scaffolded as placeholders.
> - Runtime exports are typed placeholders that **throw "not implemented" errors**.
> - Example applications fail at startup by design (the compiler Vite plugin is a placeholder).
> - Packages are `0.0.0` and are **not published** to npm.
> - The release workflow is **disabled** and every script in `scripts/` throws.
> - Ordinary JSX expressions are **not** reactive yet.
>
> See [Development priorities](#development-priorities) for what gets built first.

## Repository layout

```text
tarsierjs/
â”œâ”€â”€ packages/
â”‚   â”œâ”€â”€ reactivity/        # @tarsier/reactivity      (Phase 1)
â”‚   â”œâ”€â”€ core/              # @tarsier/core            (Phase 1)
â”‚   â”œâ”€â”€ runtime-dom/       # @tarsier/runtime-dom     (Phase 1)
â”‚   â”œâ”€â”€ compiler/          # @tarsier/compiler        (Phase 2)
â”‚   â”œâ”€â”€ router/            # @tarsier/router          (Phase 3)
â”‚   â”œâ”€â”€ content/           # @tarsier/content         (Phase 4) â€” CMS-like Markdown content
â”‚   â”œâ”€â”€ data/              # @tarsier/data            (Phase 4) â€” REST & GraphQL clients
â”‚   â”œâ”€â”€ server-renderer/   # @tarsier/server-renderer (Phase 4)
â”‚   â”œâ”€â”€ cli/               # @tarsier/cli             (Phase 3)
â”‚   â”œâ”€â”€ devtools/          # @tarsier/devtools        (Phase 3)
â”‚   â””â”€â”€ testing/           # @tarsier/testing         (Phase 3)
â”œâ”€â”€ examples/              # counter, todo, forms, context, routing, dashboard, cms
â”œâ”€â”€ docs/                  # VitePress documentation site
â”œâ”€â”€ tests/                 # integration, type-tests, fixtures, e2e, benchmarks
â”œâ”€â”€ scripts/               # orchestration placeholders (throw until implemented)
â”œâ”€â”€ .changeset/            # Changesets configuration
â”œâ”€â”€ .github/workflows/     # ci.yml, test.yml, build.yml, release.yml (disabled)
â”œâ”€â”€ eslint.config.js
â”œâ”€â”€ vitest.config.ts
â”œâ”€â”€ tsconfig.base.json     # shared strict compiler options
â”œâ”€â”€ tsconfig.json          # solution file with package project references
â”œâ”€â”€ tsconfig.node.json     # type-checks scripts, Vitest config, and docs config
â”œâ”€â”€ package.json
â””â”€â”€ package-lock.json
```

## Packages

| Package                    | Responsibility                                                                         | Phase | Status              |
| -------------------------- | -------------------------------------------------------------------------------------- | ----- | ------------------- |
| `@tarsier/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                                  | 1     | Placeholder exports |
| `@tarsier/core`            | Public APIs, component types, automatic JSX runtime, context, app boundary             | 1     | Placeholder exports |
| `@tarsier/runtime-dom`     | Browser renderer, elements, attributes, events, directives, dynamic bindings           | 1     | Placeholder exports |
| `@tarsier/compiler`        | TypeScript compiler API parsing, JSX and `.trs` SFC compilation, analysis, Vite plugin | 2     | Placeholder exports |
| `@tarsier/testing`         | `render`, `cleanup`, `screen`, event helpers, planned matchers                         | 3     | Placeholder exports |
| `@tarsier/router`          | Routes, matching, navigation, history, guards, `Link`, `RouterView`                    | 3     | Placeholder exports |
| `@tarsier/cli`             | `create`, `dev`, `build`, `preview`, `check`, `generate` commands                      | 3     | Placeholder binary  |
| `@tarsier/devtools`        | Inspector, component tree, signal inspector, timeline, performance, bridge             | 3     | Placeholder exports |
| `@tarsier/server-renderer` | Platform-neutral `renderToString`, `renderToStream`, `hydrate`                         | 4     | Placeholder exports |
| `@tarsier/content`         | CMS-like collections of Markdown files, frontmatter, typed queries                     | 4     | Placeholder exports |
| `@tarsier/data`            | Typed REST and GraphQL clients with a shared request cache                             | 4     | Placeholder exports |

Each package has its own `package.json`, `tsconfig.json` (composite project), `README.md`, `src/`,
and `tests/`. All packages are ESM (`"type": "module"`) and publish `dist/` with declaration files
once built. Together they cover the full stack: browser UI, compilation, routing, CMS-like Markdown
content, REST and GraphQL data, developer tooling, server rendering, and hydration.

## Dependency architecture

```text
@tarsier/reactivity
        â†‘
    @tarsier/core
        â†‘
 @tarsier/runtime-dom

@tarsier/compiler â”€â”€â–º typescript (compiler API)
@tarsier/router          â”€â”€â–º @tarsier/core, @tarsier/runtime-dom
@tarsier/content         â”€â”€â–º Markdown files (CMS-like collections; build/server I/O)
@tarsier/data            â”€â”€â–º REST & GraphQL APIs (platform-neutral clients)
@tarsier/server-renderer â”€â”€â–º @tarsier/core (platform-neutral; no DOM library)
@tarsier/testing         â”€â”€â–º @tarsier/core, @tarsier/runtime-dom
@tarsier/devtools        â”€â”€â–º @tarsier/core, @tarsier/reactivity
@tarsier/cli             â”€â”€â–º development/build tooling only
```

Architecture rules:

- **Ownership lives in one place.** `@tarsier/reactivity` owns ownership and cleanup. Core's
  `src/ownership/index.ts` and `src/lifecycle/on-cleanup.ts` only re-export it, and a core test
  asserts the re-export is the same function.
- **Core stays platform-neutral.** `createApp` accepts a `RendererAdapter` through `AppOptions`;
  `@tarsier/runtime-dom` supplies the browser implementation (`DomRenderer`). Core never imports
  runtime-dom.
- **SSR stays browser-free.** `@tarsier/server-renderer` depends only on `@tarsier/core` and is
  type-checked without the `DOM` library.
- **Content and data stay platform-neutral.** `@tarsier/content` reads CMS-like collections of
  Markdown files from the filesystem at build/server time, and `@tarsier/data` provides REST and
  GraphQL clients that work in both the browser and server runtimes without browser-only APIs.
  Neither package has workspace dependencies yet.
- **No cycles.** Workspace dependencies follow the graph above; examples depend on the packages they
  demonstrate.

## Examples

`examples/counter`, `examples/todo`, `examples/forms`, `examples/context`, `examples/routing`,
`examples/dashboard`, and `examples/cms` are standalone workspace applications. Each has its own
`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/app.tsx`, `src/main.tsx`, and
`src/components/` folder, and references local workspace packages with `"*"` versions.
`examples/cms` additionally ships a CMS-like `content/` tree of Markdown files under
`content/posts/`, `content/pages/`, and `content/authors/` (see `examples/cms/README.md`). The
counter, todo, and cms examples also contain sample `.trs` single-file components under
`src/components/` — code-first components with optional `@style` sections (not compiled yet).

They are **not runnable yet**:

1. `vite.config.ts` calls `tarsierCompilerPlugin()` from `@tarsier/compiler/vite`, which is a
   placeholder that throws when Vite loads the config (Phase 2).
2. `src/main.tsx` composes `createApp` with `createRenderer`, both of which throw "not implemented"
   (Phase 1).
3. `src/app.tsx` renders static placeholder JSX through a JSX runtime that throws.

These failures are intentional until the foundation and compiler packages are implemented.

## Documentation

The documentation site uses VitePress and documents the intended design, clearly marking every
unimplemented area. It is built from `docs/`:

```sh
npm run dev:docs      # local VitePress dev server
npm run build:docs    # production build into docs/.vitepress/dist
npm run preview:docs  # preview the production build
```

Start at [`docs/index.md`](./docs/index.md) or [`docs/guide/index.md`](./docs/guide/index.md).

## Requirements

- Node.js `^22.22.0 || ^24.0.0 || >=26.0.0`
- npm `>=10.9.3` (enforced through `.npmrc` with `engine-strict=true`)

Use **npm only**. Do not add pnpm, Yarn, or Bun lockfiles. Docker is not used in this repository.

## Getting started

```sh
npm install
npm run build
npm run typecheck
npm test
npm run lint
npm run format:check
```

### Root scripts

| Script                 | What it does                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run build`        | Builds all eleven packages with `tsc -b` (project references, declarations, source maps).          |
| `npm test`             | Runs `npm run build`, then Vitest (unit, integration, and type tests) with Happy DOM.              |
| `npm run test:watch`   | Runs Vitest in watch mode. Build first; integration tests import `dist/` outputs.                  |
| `npm run typecheck`    | Builds packages, then type-checks root tests, `scripts/`, tooling configs, and every workspace.    |
| `npm run lint`         | Runs ESLint (flat config, TypeScript + Prettier compatibility).                                    |
| `npm run format`       | Formats the repository with Prettier.                                                              |
| `npm run format:check` | Checks formatting without writing.                                                                 |
| `npm run clean`        | Removes TypeScript build outputs with `tsc -b --clean` (does not remove `node_modules` or caches). |
| `npm run changeset`    | Starts the Changesets CLI to record a version bump.                                                |
| `npm run dev:docs`     | Starts the VitePress dev server.                                                                   |
| `npm run build:docs`   | Builds the VitePress site.                                                                         |
| `npm run preview:docs` | Previews the built VitePress site.                                                                 |

Every package also exposes `build`, `typecheck`, and `clean` scripts that operate on its own
`tsconfig.json`; every example exposes `dev`, `build`, `preview`, and `typecheck` scripts. Example
`dev`/`build` scripts currently stop at the placeholder compiler plugin.

### What the tests cover today

Unit and integration tests currently verify **scaffolding behaviour**: placeholder functions throw
the expected "not implemented" errors, the renderer adapter boundary resolves, `onCleanup` is the
same function in core and reactivity, and the built JSX runtime is wired through the automatic
import source. Planned behaviour is recorded as `it.todo(...)` entries. Type tests check the public
types (`Component`, `ComponentProps`, `JSX.IntrinsicElements`, reactivity types).

No test claims that a framework feature works.

## JSX configuration

Tarsier.js uses the **automatic JSX runtime**:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@tarsier/core"
  }
}
```

Runtime entry points:

- `@tarsier/core/jsx-runtime` â€” `jsx`, `jsxs`, `Fragment`, and the `JSX` namespace
- `@tarsier/core/jsx-dev-runtime` â€” `jsxDEV`, `Fragment`, and the `JSX` namespace

The `JSX` namespace is exported from the runtime modules (module-scoped, not global). It types
standard HTML and SVG tags through TypeScript's `HTMLElementTagNameMap` and
`SVGElementTagNameMap`, with dedicated attribute interfaces for common tags and no `any`.
`packages/core/src/types/jsx.d.ts` is a source-only global bridge for tooling; the emitted types
come from `packages/core/src/jsx-runtime/index.ts`. Custom elements are not typed yet.

> JSX factories currently throw. Do not assume JSX expressions are reactive.

## Single-file components (`.trs`)

Tarsier.js defines its own single-file component extension, `.trs` (short for Tarsier), built on
one idea: **one file, one component function, one optional style section.** It is deliberately not
a Vue-style template/script/style split — no `<template>`, no `<script setup>`, no compiler macros, no directive
prefixes.

A `.trs` file is a TypeScript + JSX module whose default export is the component, optionally
followed by one trailing `@style` section. Styles are scoped to the component by default;
`@style global` opts out.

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

- **Props are function parameters** (`export default function Card(props: CardProps) { ... }`).
  There is no `defineProps` macro.
- **JSX is the only markup syntax** — the same automatic runtime and `JSX` types as `.tsx` files.
- **`@style` rules:** at most one per file, must be the last section, and starts at column 0 on its
  own line; everything after it is CSS. Use `@style global` for document-wide styles.
- **Status:** the format is defined but not implemented. `parseSfc` and `compileSfc` in
  `@tarsier/compiler` are placeholders that throw, and the Vite plugin does not transform
  `.trs` files yet.
- Sample (uncompiled) files: `examples/counter/src/components/Counter.trs`,
  `examples/todo/src/components/TodoItem.trs`, and
  `examples/cms/src/components/PostCard.trs`.

Read [`docs/fundamentals/single-file-components.md`](./docs/fundamentals/single-file-components.md)
for the rules, planned compilation pipeline, and open questions.

## Development priorities

| Phase | Packages                                                                   |
| ----- | -------------------------------------------------------------------------- |
| 1     | `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`             |
| 2     | `@tarsier/compiler`                                                        |
| 3     | `@tarsier/testing`, `@tarsier/router`, `@tarsier/cli`, `@tarsier/devtools` |
| 4     | `@tarsier/server-renderer`, `@tarsier/content`, `@tarsier/data`            |

Later-phase folders exist so the architecture is visible, but they are not implemented ahead of
the foundation.

## Tooling notes

- **TypeScript is pinned to `~6.0.3`.** TypeScript 7.x is the latest release, but
  `typescript-eslint@8.x` only accepts `>=4.8.4 <6.1.0`. Revisit the pin when the lint toolchain
  supports TypeScript 7. `@tarsier/compiler` also depends on `typescript` so the compiler API is
  available at runtime.
- **Vite 8 and Vitest 5** power the examples, tests, and docs. VitePress is pinned to
  `2.0.0-alpha.21`, which uses the same Vite 8.4.6 as the root workspace. VitePress 1.6.4 was
  avoided because it pulls Vite 5 and vulnerable `esbuild` / `launch-editor` versions; revisit the
  pin when VitePress 2 reaches stable. Vitest's Oxc transformer is configured to use
  `@tarsier/core` as the JSX import source for `.tsx` tests.
- **Install scripts:** the current dependency tree needs no install-script approvals. The previous
  `allowScripts.esbuild` approval was removed once VitePress switched to Vite 8, which has no
  `esbuild` dependency (and therefore no blocked install scripts on npm 12).
- **Prettier + ESLint** own formatting and linting respectively; `eslint-config-prettier` disables
  conflicting rules.

## Known intentionally incomplete configuration

| Area                     | Current state                                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Package source           | Exports are placeholders that throw; no reactive engine, renderer, compiler, router, content, data, SSR, devtools, or CLI logic exists. |
| JSX runtime              | `jsx`/`jsxs`/`jsxDEV` throw; JSX has types but no runtime.                                                                              |
| `.trs` SFCs              | Types and `parseSfc`/`compileSfc` placeholders exist; no SFC compiler, Vite transform, or editor extension yet.                         |
| Examples                 | `vite dev`/`vite build` fail in the placeholder compiler plugin; `main.tsx` bootstrap throws.                                           |
| Compiler Vite plugin     | `tarsierCompilerPlugin()` throws at config load time.                                                                                   |
| `scripts/*.ts`           | All six scripts throw "not implemented"; root scripts use `tsc -b` instead.                                                             |
| Release workflow         | Disabled with `if: ${{ false }}`; no npm publishing or provenance setup is active.                                                      |
| E2E and benchmark suites | README placeholders only; Playwright and a benchmark runner are not installed.                                                          |
| Unit test coverage       | Mostly `it.todo` plans plus assertions that placeholders throw.                                                                         |
| CLI `tarsier` binary     | Runs and exits 1 with "not implemented".                                                                                                |
| Coverage reporting       | No coverage provider configured yet.                                                                                                    |

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## License

[MIT](./LICENSE) Â© Jobet P. Casquejo
