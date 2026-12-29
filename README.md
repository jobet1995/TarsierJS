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
- **Compilation:** JSX and TypeScript transforms built on the TypeScript compiler API, Tarsier file
  types (`.trs` components, `.trx` app modules, `.trc` config), and a Vite plugin.
- **Routing:** client-side routing with route matching, navigation guards, history integration, and
  navigation components.
- **Content (CMS):** content is organised the way a CMS organises it — collections of `.trm`
  Markdown files with frontmatter, typed schemas, and queryable entries (`@tarsier/content`).
- **Data:** typed REST and GraphQL clients with a shared request cache for server rendering and
  browser code (`@tarsier/data`).
- **Forms & i18n:** typed form state with validation (`@tarsier/forms`) and reactive message
  catalogs with interpolation (`@tarsier/i18n`).
- **Head & SEO:** SSR-ready document head descriptor management (`@tarsier/head`).
- **Server API:** platform-neutral REST routes, GraphQL endpoint handling, and middleware
  (`@tarsier/server`).
- **Application & ecosystem modules:** optional first-party packages for authentication
  (`@tarsier/auth`), stores (`@tarsier/store`), realtime (`@tarsier/realtime`), config
  (`@tarsier/config`), headless UI (`@tarsier/ui`), motion (`@tarsier/motion`), images
  (`@tarsier/image`), PWA (`@tarsier/pwa`), host adapters (`@tarsier/adapters`), and editor tooling
  (`@tarsier/language-server`).
- **Tooling:** project scaffolding and dev commands (`@tarsier/cli`), framework inspection
  (`@tarsier/devtools`), and testing utilities (`@tarsier/testing`).
- **Server:** platform-neutral server-side rendering (string and streaming) with hydration
  (`@tarsier/server-renderer`), kept free of browser-only APIs.

> ## ⚠️ Project status: initial scaffolding
>
> **No layer of the stack is implemented yet.** This repository contains the monorepo folder
> structure, workspace manifests, strict TypeScript configuration, placeholder source modules,
> placeholder tests, documentation pages, example shells, and tooling configuration.
>
> - The full stack — browser UI, compiler, router, CMS-like Markdown content, REST/GraphQL data
>   and API routes, forms, i18n, head management, auth, stores, realtime, config, headless UI,
>   motion, images, PWA, host adapters, language server, CLI, devtools, testing, and SSR/hydration —
>   is scaffolded as placeholders. See the
>   [capability map](docs/guide/capabilities.md) and
>   [design principles](docs/guide/design.md).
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
├── packages/
│   ├── reactivity/        # @tarsier/reactivity      (Phase 1)
│   ├── core/              # @tarsier/core            (Phase 1)
│   ├── runtime-dom/       # @tarsier/runtime-dom     (Phase 1)
│   ├── compiler/          # @tarsier/compiler        (Phase 2)
│   ├── router/            # @tarsier/router          (Phase 3)
│   ├── content/           # @tarsier/content         (Phase 4) — CMS-like Markdown content
│   ├── data/              # @tarsier/data            (Phase 4) — REST & GraphQL clients
│   ├── server-renderer/   # @tarsier/server-renderer (Phase 4)
│   ├── forms/             # @tarsier/forms           (Phase 5) — typed forms & validation
│   ├── i18n/              # @tarsier/i18n            (Phase 5) — reactive i18n
│   ├── head/              # @tarsier/head            (Phase 5) — head & SEO metadata
│   ├── server/            # @tarsier/server          (Phase 5) — REST & GraphQL API routes
│   ├── auth/              # @tarsier/auth            (Phase 5) — sessions & OAuth
│   ├── store/             # @tarsier/store           (Phase 5) — named reactive stores
│   ├── realtime/          # @tarsier/realtime        (Phase 5) — WebSocket & SSE
│   ├── config/            # @tarsier/config          (Phase 5) — typed env configuration
│   ├── ui/                # @tarsier/ui              (Phase 6) — headless UI primitives
│   ├── motion/            # @tarsier/motion          (Phase 6) — presence & transitions
│   ├── image/             # @tarsier/image           (Phase 6) — responsive images
│   ├── pwa/               # @tarsier/pwa             (Phase 6) — manifest, service worker
│   ├── adapters/          # @tarsier/adapters        (Phase 6) — Node & Fetch host adapters
│   ├── language-server/   # @tarsier/language-server (Phase 6) — editor tooling
│   ├── cli/               # @tarsier/cli             (Phase 3)
│   ├── devtools/          # @tarsier/devtools        (Phase 3)
│   └── testing/           # @tarsier/testing         (Phase 3)
├── examples/              # counter, todo, forms, context, routing, dashboard, cms
├── editors/vscode/        # VS Code extension: icons + grammars for .trs/.trx/.trm/.trc
├── docs/                  # VitePress documentation site
├── tests/                 # integration, type-tests, fixtures, e2e, benchmarks
├── scripts/               # orchestration placeholders (throw until implemented)
├── .changeset/            # Changesets configuration
├── .github/workflows/     # ci.yml, test.yml, build.yml, release.yml (disabled)
├── eslint.config.js
├── vitest.config.ts
├── tsconfig.base.json     # shared strict compiler options
├── tsconfig.json          # solution file with package project references
├── tsconfig.node.json     # type-checks scripts, Vitest config, and docs config
├── package.json
└── package-lock.json
```

## Packages

| Package                    | Responsibility                                                                              | Phase | Status              |
| -------------------------- | ------------------------------------------------------------------------------------------- | ----- | ------------------- |
| `@tarsier/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                                       | 1     | Placeholder exports |
| `@tarsier/core`            | Public APIs, component types, automatic JSX runtime, context, app boundary                  | 1     | Placeholder exports |
| `@tarsier/runtime-dom`     | Browser renderer, elements, attributes, events, directives, dynamic bindings                | 1     | Placeholder exports |
| `@tarsier/compiler`        | TypeScript compiler API parsing, JSX, `.trs` SFC / `.trx` / `.trc` compilation, Vite plugin | 2     | Placeholder exports |
| `@tarsier/testing`         | `render`, `cleanup`, `screen`, event helpers, planned matchers                              | 3     | Placeholder exports |
| `@tarsier/router`          | Routes, matching, navigation, history, guards, `Link`, `RouterView`                         | 3     | Placeholder exports |
| `@tarsier/cli`             | `create`, `dev`, `build`, `preview`, `check`, `generate` commands                           | 3     | Placeholder binary  |
| `@tarsier/devtools`        | Inspector, component tree, signal inspector, timeline, performance, bridge                  | 3     | Placeholder exports |
| `@tarsier/server-renderer` | Platform-neutral `renderToString`, `renderToStream`, `hydrate`                              | 4     | Placeholder exports |
| `@tarsier/content`         | CMS-like collections of `.trm` Markdown files, frontmatter, typed queries                   | 4     | Placeholder exports |
| `@tarsier/data`            | Typed REST and GraphQL clients with a shared request cache                                  | 4     | Placeholder exports |
| `@tarsier/forms`           | Typed form state, field tracking, validation, submission                                    | 5     | Placeholder exports |
| `@tarsier/i18n`            | Reactive locales, message catalogs, interpolation                                           | 5     | Placeholder exports |
| `@tarsier/head`            | SSR-ready document head and SEO metadata management                                         | 5     | Placeholder exports |
| `@tarsier/server`          | REST routes, GraphQL endpoint handler, middleware, platform-neutral server                  | 5     | Placeholder exports |
| `@tarsier/auth`            | Sessions, password hashing, and OAuth providers                                             | 5     | Placeholder exports |
| `@tarsier/store`           | Named reactive global stores                                                                | 5     | Placeholder exports |
| `@tarsier/realtime`        | Reactive WebSocket and Server-Sent Events clients                                           | 5     | Placeholder exports |
| `@tarsier/config`          | Typed, validated environment configuration                                                  | 5     | Placeholder exports |
| `@tarsier/ui`              | Headless, unstyled accessible UI primitives                                                 | 6     | Placeholder exports |
| `@tarsier/motion`          | CSS-driven `Presence` and transition primitives                                             | 6     | Placeholder exports |
| `@tarsier/image`           | Responsive `Image` component and build-time optimization                                    | 6     | Placeholder exports |
| `@tarsier/pwa`             | Web app manifest, service worker generation, and registration                               | 6     | Placeholder exports |
| `@tarsier/adapters`        | Node HTTP (`./node`) and Fetch (`./fetch`) host adapters for `@tarsier/server`              | 6     | Placeholder exports |
| `@tarsier/language-server` | Editor-tooling foundation for `.trs`, `.trx`, `.trm`, `.trc`, and Tarsier.js projects       | 6     | Placeholder exports |

Each package has its own `package.json`, `tsconfig.json` (composite project), `README.md`, `src/`,
and `tests/`. All packages are ESM (`"type": "module"`) and publish `dist/` with declaration files
once built. Together they cover the full stack: browser UI, compilation, routing, CMS-like Markdown
content (with search), REST and GraphQL data, forms, i18n, document head management, API server
routes, auth, stores, realtime, config, headless UI, motion, images, PWA, host adapters, language
server, developer tooling, server rendering, and hydration.

## Dependency architecture

```text
@tarsier/reactivity
        ↑
    @tarsier/core
        ↑
 @tarsier/runtime-dom

@tarsier/compiler ──► typescript (compiler API)
@tarsier/router          ──► @tarsier/core, @tarsier/runtime-dom
@tarsier/content         ──► .trm Markdown files (CMS-like collections; build/server I/O)
@tarsier/data            ──► REST & GraphQL APIs (platform-neutral clients)
@tarsier/forms           ──► @tarsier/reactivity
@tarsier/i18n            ──► @tarsier/reactivity
@tarsier/head            ──► document head descriptors (no DOM globals)
@tarsier/server          ──► REST & GraphQL API routes, middleware
@tarsier/auth            ──► session/OAuth interfaces (storage injected, no DB driver)
@tarsier/store           ──► @tarsier/reactivity
@tarsier/realtime        ──► @tarsier/reactivity
@tarsier/config          ──► typed env records (no process globals)
@tarsier/ui, motion, image ──► @tarsier/core
@tarsier/pwa             ──► build-time manifest/service worker + browser registration
@tarsier/adapters        ──► @tarsier/server (./node and ./fetch subpaths)
@tarsier/language-server ──► @tarsier/compiler (diagnostics)
@tarsier/server-renderer ──► @tarsier/core (platform-neutral; no DOM library)
@tarsier/testing         ──► @tarsier/core, @tarsier/runtime-dom
@tarsier/devtools        ──► @tarsier/core, @tarsier/reactivity
@tarsier/cli             ──► development/build tooling only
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
  `.trm` Markdown files from the filesystem at build/server time, and `@tarsier/data` provides REST and
  GraphQL clients that work in both the browser and server runtimes without browser-only APIs.
  Neither package has workspace dependencies yet.
- **Application and ecosystem modules stay platform-neutral.** Forms, i18n, head, server, auth,
  store, realtime, config, UI, motion, image, and language-server packages omit `DOM` and Node types
  from their public APIs. Browser- or host-specific code is isolated: `@tarsier/pwa` enables `DOM`
  for registration, and `@tarsier/adapters` splits `./node` and `./fetch` into separate subpaths so
  neither host bundles the other.
- **No cycles.** Workspace dependencies follow the graph above; examples depend on the packages they
  demonstrate.
- **Complete, but modular.** Only the foundation (`reactivity`, `core`, `runtime-dom`) is mandatory;
  every other capability is an optional package with no cross-dependencies beyond what it needs.

### What makes Tarsier.js different

- **One reactive model from DOM to server** — signals drive UI bindings, forms, i18n, stores,
  realtime, and devtools; there is no separate state library.
- **No virtual DOM and no template DSL** — JSX is the only markup, and bindings update only the
  nodes they affect.
- **Code-first `.trs` components** — TypeScript + JSX with one optional `@style` section; no
  wrappers, macros, or directives.
- **Own file types** — `.trs` components, `.trx` app modules, `.trm` Markdown content, and `.trc`
  config. TypeScript/TSX syntax still applies inside them and remains supported for plain
  `.ts`/`.tsx` files.
- **Content is part of the framework** — `.trm` Markdown collections with frontmatter, typed queries,
  and a build-time search index.
- **Full-stack type continuity** — typed content, form values, REST/GraphQL clients, API routes,
  and head descriptors.
- **Explicit over magic** — no decorators, no macros, no implicit env loading, no `any`; unimplemented
  APIs throw.

Read [`docs/guide/design.md`](./docs/guide/design.md) and
[`docs/guide/capabilities.md`](./docs/guide/capabilities.md) for the complete design principles and
capability inventory.

## Examples

`examples/counter`, `examples/todo`, `examples/forms`, `examples/context`, `examples/routing`,
`examples/dashboard`, and `examples/cms` are standalone workspace applications. Each has its own
`package.json`, `tsconfig.json`, `vite.config.ts`, `tarsier.config.trc`, `index.html`,
`src/app.trx`, `src/main.trx`, and `src/components/` folder, and references local workspace packages
with `"*"` versions.

Each example uses the Tarsier file types for its framework files:

- `.trx` — app shell and browser entry (`src/app.trx`, `src/main.trx`)
- `.trs` — sample components (`src/components/*.trs`, where present)
- `.trc` — project configuration (`tarsier.config.trc`)
- `.trm` — Tarsier Markdown content in `examples/cms/content/` (`posts`, `pages`, `authors`)

`vite.config.ts` stays standard TypeScript because it is Vite's own config file. See
[`docs/guide/file-types.md`](./docs/guide/file-types.md) for the full extension family.

They are **not runnable yet**:

1. `vite.config.ts` calls `tarsierCompilerPlugin()` from `@tarsier/compiler/vite`, which is a
   placeholder that throws when Vite loads the config (Phase 2).
2. `src/main.trx` composes `createApp` with `createRenderer`, both of which throw "not implemented"
   (Phase 1).
3. `src/app.trx` renders static placeholder JSX through a JSX runtime that throws.
4. `.trx`, `.trs`, `.trm`, and `.trc` files are not compiled, loaded, or type-checked by Tarsier
   tooling yet — `.ts`/`.tsx` remain the only files plain `tsc` and Vite understand today.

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
| `npm run build`        | Builds all twenty-five packages with `tsc -b` (project references, declarations, source maps).     |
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

No test claims that a framework feature works. Platform-neutral package tests start with
`// @vitest-environment node`; Happy DOM is reserved for DOM, testing-utility, and integration
tests. See [`docs/guide/testing.md`](./docs/guide/testing.md) for the full strategy (unit, type,
fixture, integration, E2E, benchmarks, and quality gates).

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

- `@tarsier/core/jsx-runtime` — `jsx`, `jsxs`, `Fragment`, and the `JSX` namespace
- `@tarsier/core/jsx-dev-runtime` — `jsxDEV`, `Fragment`, and the `JSX` namespace

The `JSX` namespace is exported from the runtime modules (module-scoped, not global). It types
standard HTML and SVG tags through TypeScript's `HTMLElementTagNameMap` and
`SVGElementTagNameMap`, with dedicated attribute interfaces for common tags and no `any`.
`packages/core/src/types/jsx.d.ts` is a source-only global bridge for tooling; the emitted types
come from `packages/core/src/jsx-runtime/index.ts`. Custom elements are not typed yet.

> JSX factories currently throw. Do not assume JSX expressions are reactive.

## Tarsier file types

Tarsier.js projects use Tarsier-specific extensions for framework files, while standard TypeScript
and Markdown files remain fully supported:

| Extension | Name              | Syntax                                               | Purpose                                                          |
| --------- | ----------------- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| `.trs`    | Tarsier component | TypeScript + JSX, optional trailing `@style` section | Single-file components                                           |
| `.trx`    | Tarsier module    | TypeScript + JSX                                     | App entry (`main.trx`), app shell (`app.trx`), plain JSX modules |
| `.trm`    | Tarsier Markdown  | Markdown + optional YAML frontmatter                 | CMS content collections (`.md` also accepted)                    |
| `.trc`    | Tarsier config    | TypeScript module with a default export              | Project config (`tarsier.config.trc`)                            |

Framework packages in this repository stay `.ts` so `tsc`, npm, and editors keep working. Plain
`.ts`/`.tsx` modules (shared utilities, tests, `vite.config.ts`, TSX components) and `.md` docs
remain supported; `.trs`/`.trx`/`.trc` embed TypeScript syntax, and `.trm` embeds Markdown. See
[`docs/guide/file-types.md`](./docs/guide/file-types.md).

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

### VS Code: Tarsier icons and syntax for `.trs`, `.trx`, `.trm`, `.trc`

`editors/vscode` is a declarative VS Code extension for all Tarsier file types. Install it locally
via **Extensions → … → Install Extension from Location…** and select `editors/vscode` (or open that
folder in VS Code and press F5). It then:

- registers `.trs` (`tarsier`), `.trx` (`tarsier-tsx`), `.trm` (`tarsier-markdown`), and `.trc`
  (`tarsier-config`) with the **Tarsier logo** (`icons/tarsier.png`) as the default file icon for
  new and existing files;
- contributes a **Tarsier Icons** file icon theme (`Preferences: File Icon Theme`) mapping all four
  extensions to the Tarsier logo for icon themes that do not fall back to language icons;
- ships its own grammars: `source.tarsier` (`.trs` layout, `@style` directives, Tarsier imports,
  embedded TypeScript/TSX + CSS), `source.trx` (Tarsier modules), `source.trm` (YAML frontmatter +
  Markdown), and `source.trc` (Tarsier config). `tarsier.injection` is injected into `source.ts` /
  `source.tsx` so plain TypeScript/TSX files keep their built-in syntax and gain Tarsier import
  scopes. Language configuration covers brackets, comments, and folding. The LSP client for
  `@tarsier/language-server` is planned.

The extension has no runtime code and is not published to the Marketplace. Windows Explorer file
association needs an OS-level installer; `editors/vscode/icons/tarsier.ico` is included for that.

## Development priorities

| Phase | Packages                                                                                                                                         |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`                                                                                   |
| 2     | `@tarsier/compiler`                                                                                                                              |
| 3     | `@tarsier/testing`, `@tarsier/router`, `@tarsier/cli`, `@tarsier/devtools`                                                                       |
| 4     | `@tarsier/server-renderer`, `@tarsier/content`, `@tarsier/data`                                                                                  |
| 5     | `@tarsier/forms`, `@tarsier/i18n`, `@tarsier/head`, `@tarsier/server`, `@tarsier/auth`, `@tarsier/store`, `@tarsier/realtime`, `@tarsier/config` |
| 6     | `@tarsier/ui`, `@tarsier/motion`, `@tarsier/image`, `@tarsier/pwa`, `@tarsier/adapters`, `@tarsier/language-server`                              |

Later-phase folders exist so the architecture is visible, but they are not implemented ahead of
the foundation. The [capability map](docs/guide/capabilities.md) lists every package, export, and
phase.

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

| Area                     | Current state                                                                                                                                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package source           | Exports are placeholders that throw; no reactive engine, renderer, compiler, router, content, data, forms, i18n, head, server, auth, store, realtime, config, ui, motion, image, pwa, adapters, language-server, SSR, devtools, or CLI logic exists. |
| JSX runtime              | `jsx`/`jsxs`/`jsxDEV` throw; JSX has types but no runtime.                                                                                                                                                                                           |
| Tarsier file types       | `.trs` SFC types and `parseSfc`/`compileSfc` placeholders exist; `.trx`, `.trm`, and `.trc` are used in examples and editor support only — no compiler, content loader, config loader, or Vite transform yet.                                        |
| VS Code extension        | Declarative only: languages, Tarsier file icons, "Tarsier Icons" theme, own grammars for `.trs`/`.trx`/`.trm`/`.trc` plus TS/TSX injection; no LSP client, and Windows Explorer association needs an OS installer.                                   |
| Examples                 | `vite dev`/`vite build` fail in the placeholder compiler plugin; `main.trx` bootstrap throws.                                                                                                                                                        |
| Compiler Vite plugin     | `tarsierCompilerPlugin()` throws at config load time.                                                                                                                                                                                                |
| `scripts/*.ts`           | All six scripts throw "not implemented"; root scripts use `tsc -b` instead.                                                                                                                                                                          |
| Release workflow         | Disabled with `if: ${{ false }}`; no npm publishing or provenance setup is active.                                                                                                                                                                   |
| E2E and benchmark suites | README placeholders only; Playwright and a benchmark runner are not installed.                                                                                                                                                                       |
| Unit test coverage       | Mostly `it.todo` plans plus assertions that placeholders throw.                                                                                                                                                                                      |
| CLI `tarsier` binary     | Runs and exits 1 with "not implemented".                                                                                                                                                                                                             |
| Coverage reporting       | No coverage provider configured yet.                                                                                                                                                                                                                 |

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## License

[MIT](./LICENSE) © Jobet P. Casquejo
