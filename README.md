<p align="center">
  <img src="docs/public/logo.svg" width="128" height="128" alt="Tarsier.js logo" />
</p>

# Tarsier.js

**See changes. React instantly.**

Tarsier.js is a TypeScript-first **full-stack framework** inspired by the Philippine tarsier. All 25
packages are implemented and covered by automated tests:

- **Browser UI:** **fine-grained reactivity** and **direct DOM rendering**. Instead of diffing a
  virtual DOM tree, Tarsier.js tracks the reactive state each DOM binding reads and updates only the
  affected nodes.
- **Compilation:** JSX and TypeScript transforms built on the TypeScript compiler API, Tarsier file
  types (`.trs` components, `.trx` app modules, `.trc` config), and a Vite plugin.
- **Routing:** client-side routing with route matching, navigation guards, history integration, and
  navigation components (`Link`, `RouterView`).
- **Content (CMS):** content is organised the way a CMS organises it — collections of `.trm`
  Markdown files with frontmatter, typed schemas, Markdown compilation, and a search index
  (`@tarsierjs/content`).
- **Data:** typed REST and GraphQL clients with a shared request cache for server rendering and
  browser code (`@tarsierjs/data`).
- **Forms & i18n:** typed form state with validation (`@tarsierjs/forms`) and reactive message
  catalogs with interpolation (`@tarsierjs/i18n`).
- **Head & SEO:** SSR-ready document head descriptor management (`@tarsierjs/head`).
- **Server API:** platform-neutral REST routes, GraphQL endpoint handling, middleware, and host
  adapters (`@tarsierjs/server`, `@tarsierjs/adapters`).
- **Application & ecosystem modules:** optional first-party packages for authentication
  (`@tarsierjs/auth`), stores (`@tarsierjs/store`), realtime (`@tarsierjs/realtime`), config
  (`@tarsierjs/config`), headless UI (`@tarsierjs/ui`), motion (`@tarsierjs/motion`), images
  (`@tarsierjs/image`), PWA (`@tarsierjs/pwa`), host adapters (`@tarsierjs/adapters`), and editor tooling
  (`@tarsierjs/language-server`).
- **Tooling:** one-command project start, scaffolding, and dev commands (`@tarsierjs/cli`),
  framework inspection (`@tarsierjs/devtools`), and testing utilities (`@tarsierjs/testing`).
- **Server rendering:** platform-neutral server-side rendering (string and streaming) with
  hydration (`@tarsierjs/server-renderer`), kept free of browser-only APIs.

> ## Project status
>
> **All 25 packages are implemented in this workspace**, and the example applications build and run.
>
> - Every package listed below has a working implementation backed by unit, integration, and type
>   tests.
> - Packages are version `0.1.0` and are **not published** to npm yet. The release workflow is
>   disabled.
> - A few follow-ups are intentionally still planned — see
>   [Known intentionally incomplete](#known-intentionally-incomplete).
> - [`scripts/start.mjs`](scripts/start.mjs) powers `npm start`; the other orchestration placeholders
>   in [`scripts/`](scripts) still throw, and repository scripts call `tsc -b` and Vitest directly.
>
> See the [capability map](docs/guide/capabilities.md), [installation guide](docs/guide/installation.md),
> and [design principles](docs/guide/design.md).

## Repository layout

```text
tarsierjs/
├── packages/
│   ├── reactivity/        # @tarsierjs/reactivity
│   ├── core/              # @tarsierjs/core
│   ├── runtime-dom/       # @tarsierjs/runtime-dom
│   ├── compiler/          # @tarsierjs/compiler
│   ├── router/            # @tarsierjs/router
│   ├── content/           # @tarsierjs/content — CMS-like Markdown content
│   ├── data/              # @tarsierjs/data — REST & GraphQL clients
│   ├── server-renderer/   # @tarsierjs/server-renderer
│   ├── forms/             # @tarsierjs/forms — typed forms & validation
│   ├── i18n/              # @tarsierjs/i18n — reactive i18n
│   ├── head/              # @tarsierjs/head — head & SEO metadata
│   ├── server/            # @tarsierjs/server — REST & GraphQL API routes
│   ├── auth/              # @tarsierjs/auth — sessions & OAuth
│   ├── store/             # @tarsierjs/store — named reactive stores
│   ├── realtime/          # @tarsierjs/realtime — WebSocket & SSE
│   ├── config/            # @tarsierjs/config — typed env configuration
│   ├── ui/                # @tarsierjs/ui — headless UI primitives
│   ├── motion/            # @tarsierjs/motion — presence & transitions
│   ├── image/             # @tarsierjs/image — responsive images
│   ├── pwa/               # @tarsierjs/pwa — manifest, service worker
│   ├── adapters/          # @tarsierjs/adapters — Node & Fetch host adapters
│   ├── language-server/   # @tarsierjs/language-server — editor tooling
│   ├── cli/               # @tarsierjs/cli
│   ├── devtools/          # @tarsierjs/devtools
│   └── testing/           # @tarsierjs/testing
├── examples/              # counter, todo, forms, context, routing, dashboard, cms
├── default-app/           # generated default starter from `npm start` (gitignored, recreated each run)
├── editors/vscode/        # VS Code extension: icons + grammars for .trs/.trx/.trm/.trc
├── docs/                  # VitePress documentation site
├── tests/                 # integration, type-tests, fixtures, e2e, benchmarks
├── scripts/               # start.mjs + orchestration placeholders (other scripts still throw)
├── .changeset/            # Changesets configuration
├── .github/workflows/     # ci.yml, test.yml, build.yml, release.yml (release disabled)
├── eslint.config.js
├── vitest.config.ts
├── tsconfig.base.json     # shared strict compiler options
├── tsconfig.json          # solution file with package project references
├── tsconfig.node.json     # type-checks scripts, Vitest config, and docs config
├── package.json
└── package-lock.json
```

## Packages

All 25 packages are implemented. Versions remain `0.1.0` until the first release.

| Package                      | Responsibility                                                                              | Status                |
| ---------------------------- | ------------------------------------------------------------------------------------------- | --------------------- |
| `@tarsierjs/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                                       | Implemented (`0.1.0`) |
| `@tarsierjs/core`            | Public APIs, component types, automatic JSX runtime, context, app boundary                  | Implemented (`0.1.0`) |
| `@tarsierjs/runtime-dom`     | Browser renderer, elements, attributes, events, directives, dynamic bindings                | Implemented (`0.1.0`) |
| `@tarsierjs/compiler`        | TypeScript compiler API parsing, JSX, `.trs` SFC / `.trx` / `.trc` compilation, Vite plugin | Implemented (`0.1.0`) |
| `@tarsierjs/testing`         | `render`, `cleanup`, `screen`, event helpers, matcher types                                 | Implemented (`0.1.0`) |
| `@tarsierjs/router`          | Routes, matching, navigation, history, guards, `Link`, `RouterView`                         | Implemented (`0.1.0`) |
| `@tarsierjs/cli`             | `start`, `create`, `dev`, `build`, `preview`, `check`, `generate` commands                  | Implemented (`0.1.0`) |
| `@tarsierjs/devtools`        | Inspector, component tree, signal inspector, timeline, performance, bridge                  | Implemented (`0.1.0`) |
| `@tarsierjs/server-renderer` | Platform-neutral `renderToString`, `renderToStream`, `hydrate`                              | Implemented (`0.1.0`) |
| `@tarsierjs/content`         | CMS-like collections of `.trm` Markdown files, frontmatter, Markdown, search                | Implemented (`0.1.0`) |
| `@tarsierjs/data`            | Typed REST and GraphQL clients with a shared request cache                                  | Implemented (`0.1.0`) |
| `@tarsierjs/forms`           | Typed form state, field tracking, validation, submission                                    | Implemented (`0.1.0`) |
| `@tarsierjs/i18n`            | Reactive locales, message catalogs, interpolation                                           | Implemented (`0.1.0`) |
| `@tarsierjs/head`            | SSR-ready document head and SEO metadata management                                         | Implemented (`0.1.0`) |
| `@tarsierjs/server`          | REST routes, GraphQL endpoint handler, middleware, platform-neutral server                  | Implemented (`0.1.0`) |
| `@tarsierjs/auth`            | Sessions, password hashing, and OAuth providers                                             | Implemented (`0.1.0`) |
| `@tarsierjs/store`           | Named reactive global stores                                                                | Implemented (`0.1.0`) |
| `@tarsierjs/realtime`        | Reactive WebSocket and Server-Sent Events clients                                           | Implemented (`0.1.0`) |
| `@tarsierjs/config`          | Typed, validated environment configuration                                                  | Implemented (`0.1.0`) |
| `@tarsierjs/ui`              | Headless, unstyled accessible UI primitives                                                 | Implemented (`0.1.0`) |
| `@tarsierjs/motion`          | CSS-driven `Presence` and transition primitives                                             | Implemented (`0.1.0`) |
| `@tarsierjs/image`           | Responsive `Image` component and build-time optimization                                    | Implemented (`0.1.0`) |
| `@tarsierjs/pwa`             | Web app manifest, service worker generation, and registration                               | Implemented (`0.1.0`) |
| `@tarsierjs/adapters`        | Node HTTP (`./node`) and Fetch (`./fetch`) host adapters for `@tarsierjs/server`            | Implemented (`0.1.0`) |
| `@tarsierjs/language-server` | Editor-tooling foundation for `.trs`, `.trx`, `.trm`, `.trc`, and Tarsier.js projects       | Implemented (`0.1.0`) |

Each package has its own `package.json`, `tsconfig.json` (composite project), `README.md`, `src/`,
and `tests/`. All packages are ESM (`"type": "module"`) and publish `dist/` with declaration files
once built. Together they cover the full stack: browser UI, compilation, routing, CMS-like Markdown
content (with search), REST and GraphQL data, forms, i18n, document head management, API server
routes, auth, stores, realtime, config, headless UI, motion, images, PWA, host adapters, language
server, developer tooling, server rendering, and hydration.

## Dependency architecture

```text
@tarsierjs/reactivity
        ↑
    @tarsierjs/core
        ↑
 @tarsierjs/runtime-dom

@tarsierjs/compiler ──► typescript (compiler API)
@tarsierjs/router          ──► @tarsierjs/core, @tarsierjs/runtime-dom
@tarsierjs/content         ──► .trm Markdown files (CMS-like collections; build/server I/O)
@tarsierjs/data            ──► REST & GraphQL APIs (platform-neutral clients)
@tarsierjs/forms           ──► @tarsierjs/reactivity
@tarsierjs/i18n            ──► @tarsierjs/reactivity
@tarsierjs/head            ──► document head descriptors (no DOM globals)
@tarsierjs/server          ──► REST & GraphQL API routes, middleware
@tarsierjs/auth            ──► session/OAuth interfaces (storage injected, no DB driver)
@tarsierjs/store           ──► @tarsierjs/reactivity
@tarsierjs/realtime        ──► @tarsierjs/reactivity
@tarsierjs/config          ──► typed env records (no process globals)
@tarsierjs/ui, motion, image ──► @tarsierjs/core
@tarsierjs/pwa             ──► build-time manifest/service worker + browser registration
@tarsierjs/adapters        ──► @tarsierjs/server (./node and ./fetch subpaths)
@tarsierjs/language-server ──► @tarsierjs/compiler (diagnostics)
@tarsierjs/server-renderer ──► @tarsierjs/core (platform-neutral; no DOM library)
@tarsierjs/testing         ──► @tarsierjs/core, @tarsierjs/runtime-dom
@tarsierjs/devtools        ──► @tarsierjs/core, @tarsierjs/reactivity
@tarsierjs/cli             ──► development/build tooling only
```

Architecture rules:

- **Ownership lives in one place.** `@tarsierjs/reactivity` owns ownership and cleanup. Core's
  `src/ownership/index.ts` and `src/lifecycle/on-cleanup.ts` only re-export it, and a core test
  asserts the re-export is the same function.
- **Core stays platform-neutral.** `createApp` accepts a `RendererAdapter` through `AppOptions`;
  `@tarsierjs/runtime-dom` supplies the browser implementation (`createRenderer()`). Core never
  imports runtime-dom.
- **SSR stays browser-free.** `@tarsierjs/server-renderer` depends only on `@tarsierjs/core` and is
  type-checked without the `DOM` library. Its `hydrate` delegates to the DOM renderer through a
  global hook registered by `@tarsierjs/runtime-dom`.
- **Content and data stay platform-neutral.** `@tarsierjs/content` parses/compiles Markdown without
  browser-only APIs; only its `loadContent` filesystem loader touches Node at build/server time.
  `@tarsierjs/data` provides REST and GraphQL clients that work in both the browser and server
  runtimes through an injectable fetch contract.
- **Application and ecosystem modules stay platform-neutral.** Forms, i18n, head, server, auth,
  store, realtime, config, UI, motion, image, and language-server packages omit `DOM` and Node types
  from their public APIs. Browser- or host-specific code is isolated: `@tarsierjs/pwa` enables `DOM`
  for registration, and `@tarsierjs/adapters` splits `./node` and `./fetch` into separate subpaths so
  neither host bundles the other.
- **No cycles.** Workspace dependencies follow the graph above; examples depend on the packages they
  demonstrate.
- **Complete, but modular.** Only the foundation (`reactivity`, `core`, `runtime-dom`) is mandatory;
  every other capability is an optional package with no cross-dependencies beyond what it needs.

### What makes Tarsier.js different

- **One reactive model from DOM to server** — signals drive UI bindings, forms, i18n, stores,
  realtime, and devtools; there is no separate state library.
- **No virtual DOM and no template DSL** — JSX is the only markup, and compiler-emitted bindings
  update only the nodes they affect while preserving node identity.
- **Code-first `.trs` components** — TypeScript + JSX with one optional `@style` section; no
  wrappers, macros, or directive prefixes.
- **Own file types** — `.trs` components, `.trx` app modules, `.trm` Markdown content, and `.trc`
  config. TypeScript/TSX syntax still applies inside them and remains supported for plain
  `.ts`/`.tsx` files.
- **Content is part of the framework** — `.trm` Markdown collections with frontmatter, typed
  queries, Markdown compilation, and a build-time search index.
- **Full-stack type continuity** — typed content, form values, REST/GraphQL clients, API routes,
  and head descriptors.
- **Explicit over magic** — no decorators, no macros, no implicit env loading, no `any` in public
  APIs.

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

Start the project from the repository root with one command:

```sh
npm start
```

Root `npm start`:

1. Runs `prestart` (`npm run build`) so the workspace packages and CLI are built.
2. Generates a fresh **default project folder structure** in `default-app/` from the `basic`
   template — `public/favicon.svg`, `index.html`, `package.json`, `tsconfig.json`,
   `vite.config.ts`, `tarsier.config.trc`, `src/app.trx`, `src/main.trx`, `src/styles.css`,
   `src/components/Counter.trs`, and `src/routes/`.
3. Starts that generated project with Vite. Open the URL Vite prints; pass Vite flags after `--`,
   for example `npm start -- --port 3000`.

`default-app/` is gitignored and regenerated on every run, so it always contains the complete
default structure. Set the `TARSIER_TEMPLATE` environment variable to `minimal` or `router` to
generate another built-in template.

The standalone CLI provides the same one-command workflow for any project name:

```sh
# From a built repository checkout
node packages/cli/dist/cli.js start my-app
```

`tarsier start <project>` creates the project folder structure and default `basic` template when
the directory is missing or empty, then starts the Vite dev server. If the directory already
contains a project, it is started without overwriting files. Options include
`--template minimal|router`, `--force`, `--port`, `--host`, `--open`, `--mode`, and `--base`. Use
`tarsier create <dir>` when you only want to scaffold without starting a server. See
[`docs/guide/cli.md`](./docs/guide/cli.md) and [`docs/api/cli.md`](./docs/api/cli.md) for the full
command and API reference.

To start one of the bundled examples instead, build the packages once with `npm run build`, then:

```sh
# From the repository root
npm start --workspace @tarsier-examples/cms

# Or from an example directory
cd examples/counter
npm start        # alias for `npm run dev` (Vite dev server with @tarsierjs/compiler/vite)
npm run build    # production build
npm run preview  # preview the build
```

Examples demonstrate:

| Example     | What it shows                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------- |
| `counter`   | Reactive signal binding compiled into a fine-grained DOM update                                    |
| `todo`      | Reactive list add/toggle/remove with `.trs` child components                                       |
| `forms`     | `createForm` values, touched state, validators, and submission through reactive DOM bindings       |
| `context`   | `createContext` / `useContext` with a reactive provider value                                      |
| `routing`   | `createRouter`, `defineRoutes`, `Link`, `RouterView`, route params, redirects, and scoped styles   |
| `dashboard` | `computed`/`createMemo` and batched updates across `.trs` cards                                    |
| `cms`       | `.trm` content parsed with `@tarsierjs/content`, rendered as HTML, and searched with a built index |

## Documentation

The documentation site uses VitePress and documents the implemented APIs, guides, and remaining
planned work. It is built from `docs/`:

```sh
npm run dev:docs      # local VitePress dev server
npm run build:docs    # production build into docs/.vitepress/dist
npm run preview:docs  # preview the production build
```

Every `@tarsierjs/*` package has an API reference page under [`docs/api/`](./docs/api/), and
[`docs/guide/cli.md`](./docs/guide/cli.md) covers `tarsier start`, all CLI commands, templates, and
the generated project structure. Start at [`docs/index.md`](./docs/index.md) or
[`docs/guide/index.md`](./docs/guide/index.md).

## Requirements

- Node.js `^22.22.0 || ^24.0.0 || >=26.0.0`
- npm `>=10.9.3` (enforced through `.npmrc` with `engine-strict=true`)

This monorepo is developed with **npm only** (one `package-lock.json`; do not add pnpm, Yarn, or Bun
lockfiles). Docker is not used in this repository.

### Package installation

`@tarsierjs/*` packages are standard ESM packages with conditional `exports` (`types`, `import`,
`default`), so applications can install them with npm, pnpm, Yarn, Bun, or Deno (`npm:` specifiers).
The packages are `0.1.0` and not yet published; the install commands below become available with the
first release. Until then, use the workspace examples or link local packages.

| Tool | Install command                                           |
| ---- | --------------------------------------------------------- |
| npm  | `npm install @tarsierjs/core @tarsierjs/runtime-dom`      |
| pnpm | `pnpm add @tarsierjs/core @tarsierjs/runtime-dom`         |
| Yarn | `yarn add @tarsierjs/core @tarsierjs/runtime-dom`         |
| Bun  | `bun add @tarsierjs/core @tarsierjs/runtime-dom`          |
| Deno | `deno add npm:@tarsierjs/core npm:@tarsierjs/runtime-dom` |

See [`docs/guide/installation.md`](./docs/guide/installation.md) for CLI commands, Deno notes, and
the package layer list.

## Getting started

For repository development (npm only):

```sh
npm install
npm run build
npm run typecheck
npm test
npm run lint
npm run format:check
```

### Root scripts

| Script                     | What it does                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`            | Builds all twenty-five packages with `tsc -b` (project references, declarations, source maps).                                                                      |
| `npm test`                 | Runs `npm run build`, then Vitest (unit, integration, and type tests) with Happy DOM.                                                                               |
| `npm run test:watch`       | Runs Vitest in watch mode. Build first; integration tests import `dist/` outputs.                                                                                   |
| `npm run typecheck`        | Builds packages, then type-checks root tests, `scripts/`, tooling configs, and every workspace.                                                                     |
| `npm run lint`             | Runs ESLint (flat config, TypeScript + Prettier compatibility).                                                                                                     |
| `npm run format`           | Formats the repository with Prettier.                                                                                                                               |
| `npm run format:check`     | Checks formatting without writing.                                                                                                                                  |
| `npm run clean`            | Removes TypeScript build outputs with `tsc -b --clean` (does not remove `node_modules` or caches).                                                                  |
| `npm start`                | Runs `prestart` (`npm run build`), generates the default project structure in `default-app/`, then starts its Vite dev server; extra flags pass through after `--`. |
| `npm run publish:packages` | Builds and publishes all 25 `@tarsierjs/*` packages in dependency order; flags such as `--dry-run` or `--otp=<code>` pass through after `--`.                       |
| `npm run changeset`        | Starts the Changesets CLI to record a version bump.                                                                                                                 |
| `npm run dev:docs`         | Starts the VitePress dev server.                                                                                                                                    |
| `npm run build:docs`       | Builds the VitePress site.                                                                                                                                          |
| `npm run preview:docs`     | Previews the built VitePress site.                                                                                                                                  |

Every package also exposes `build`, `typecheck`, and `clean` scripts that operate on its own
`tsconfig.json`; every example exposes `start` (alias for `dev`), `dev`, `build`, `preview`, and
`typecheck` scripts.

### What the tests cover

- **Unit tests** in every `packages/*/tests/` verify the reactive engine, renderer, compiler, router,
  SSR/hydration, content pipeline, data clients, server/auth/adapters, forms, i18n, head, store,
  realtime, config, UI, motion, image, PWA, CLI, devtools, and language-server behaviours.
- **Integration tests** in `tests/integration/` exercise real component rendering, reactive DOM
  updates, app lifecycle, SSR and hydration, package metadata, workspace manifests, and VS Code
  extension assets.
- **Type tests** in `tests/type-tests/` check the public types (`Component`, `ComponentProps`,
  `JSX.IntrinsicElements`, reactivity types, and more).
- Platform-neutral package tests start with `// @vitest-environment node`; Happy DOM is reserved
  for DOM, testing-utility, and integration tests.

See [`docs/guide/testing.md`](./docs/guide/testing.md) for the full strategy (unit, type, fixture,
integration, E2E, benchmarks, and quality gates).

## JSX configuration

Tarsier.js uses the **automatic JSX runtime**:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@tarsierjs/core"
  }
}
```

Runtime entry points:

- `@tarsierjs/core/jsx-runtime` — `jsx`, `jsxs`, `Fragment`, and the `JSX` namespace
- `@tarsierjs/core/jsx-dev-runtime` — `jsxDEV`, `Fragment`, and the `JSX` namespace

The `JSX` namespace is exported from the runtime modules (module-scoped, not global). It types
standard HTML and SVG tags through TypeScript's `HTMLElementTagNameMap` and
`SVGElementTagNameMap`, with dedicated attribute interfaces for common tags and no `any`.
`packages/core/src/types/jsx.d.ts` is a source-only global bridge for tooling; the emitted types
come from `packages/core/src/jsx-runtime/index.ts`.

How updates work:

- The Vite plugin (`@tarsierjs/compiler/vite`) compiles `.trs`, `.trx`, and `.tsx` modules and wraps
  dynamic intrinsic attributes/children in fine-grained reactive thunks, so signal changes update
  only the affected DOM nodes.
- Dynamic component props and child components re-render the affected component subtree.
- Plain JSX rendered without the compiler still works through component re-renders, but expressions
  are not wrapped as fine-grained bindings automatically. Use the plugin (as the examples do) for
  fine-grained updates.

## Tarsier file types

Tarsier.js projects use Tarsier-specific extensions for framework files, while standard TypeScript
and Markdown files remain fully supported:

| Logo                                                                           | Extension | Name              | Syntax                                               | Purpose                                                           |
| ------------------------------------------------------------------------------ | --------- | ----------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| <img src="docs/public/logos/trs.svg" width="36" height="36" alt=".trs logo" /> | `.trs`    | Tarsier component | TypeScript + JSX, optional trailing `@style` section | Single-file components with optional scoped CSS                   |
| <img src="docs/public/logos/trx.svg" width="36" height="36" alt=".trx logo" /> | `.trx`    | Tarsier module    | TypeScript + JSX                                     | App entry (`main.trx`), app shell (`app.trx`), shared JSX modules |
| <img src="docs/public/logos/trm.svg" width="36" height="36" alt=".trm logo" /> | `.trm`    | Tarsier Markdown  | Markdown + optional YAML frontmatter                 | CMS content collections (`.md` also accepted)                     |
| <img src="docs/public/logos/trc.svg" width="36" height="36" alt=".trc logo" /> | `.trc`    | Tarsier config    | TypeScript module with a default export              | Project config (`tarsier.config.trc`)                             |

Each extension has its own logo: `.trs` amber `<>` component, `.trx` sky-blue `{}` module, `.trm`
mint `#` Markdown content, and `.trc` violet sliders config.

Framework packages in this repository stay `.ts` so `tsc`, npm, and editors keep working. Plain
`.ts`/`.tsx` modules (shared utilities, tests, `vite.config.ts`, TSX components) and `.md` docs
remain supported; `.trs`/`.trx`/`.trc` embed TypeScript syntax, and `.trm` embeds Markdown. See
[`docs/guide/file-types.md`](./docs/guide/file-types.md).

## Single-file components (`.trs`)

Tarsier.js defines its own single-file component extension, `.trs` (short for Tarsier), built on
one idea: **one file, one component function, one optional style section.** It is deliberately not
a Vue-style template/script/style split — no `<template>`, no `<script setup>`, no compiler macros, no
directive prefixes.

A `.trs` file is a TypeScript + JSX module whose default export is the component, optionally
followed by one trailing `@style` section. Styles are scoped to the component by default;
`@style global` opts out. The compiler injects `data-tarsier-scope` attributes and rewrites selectors
accordingly, and the Vite plugin serves the styles through a virtual CSS module.

```text
import { createSignal } from '@tarsierjs/reactivity';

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
- **Status:** implemented in `@tarsierjs/compiler` (`parseSfc`, `compileSfc`) and the Vite plugin,
  with working samples in `examples/*/src/components/*.trs`.

Read [`docs/fundamentals/single-file-components.md`](./docs/fundamentals/single-file-components.md)
for the rules and compilation pipeline.

### VS Code: Tarsier icons and syntax for `.trs`, `.trx`, `.trm`, `.trc`

`editors/vscode` is a declarative VS Code extension for all Tarsier file types. Install it locally
via **Extensions → … → Install Extension from Location…** and select `editors/vscode` (or open that
folder in VS Code and press F5). It then:

- registers `.trs` (`tarsier`), `.trx` (`tarsier-tsx`), `.trm` (`tarsier-markdown`), and `.trc`
  (`tarsier-config`) with **per-extension Tarsier logos** (`trs.png`, `trx.png`, `trm.png`,
  `trc.png`) as their default file icons for new and existing files;
- contributes a **Tarsier Icons** file icon theme (`Preferences: File Icon Theme`) mapping each
  extension to its own logo (`trs.svg`, `trx.svg`, `trm.svg`, `trc.svg`) for icon themes that do
  not fall back to language icons;
- ships its own grammars: `source.tarsier` (`.trs` layout, `@style` directives, embedded
  TypeScript/TSX + CSS), `source.trx` (Tarsier modules, embedded TSX), `source.trm` (YAML
  frontmatter + Markdown), and `source.trc` (Tarsier config, embedded TypeScript). Import and
  re-export specifiers (`@tarsierjs/*`, `*.trs`, `*.trx`) are scoped by `tarsier.injection` and
  `tarsier.export-injection`, injected into `source.ts`, `source.tsx`, `source.tarsier`,
  `source.trx`, and `source.trc` — so plain TypeScript/TSX files keep their built-in syntax and only
  gain Tarsier scopes on import/re-export specifiers. Language configuration covers brackets,
  comments, and folding. The LSP client for `@tarsierjs/language-server` is planned.

The extension has no runtime code and is not published to the Marketplace. Windows Explorer file
association needs an OS-level installer; per-extension `.ico` assets (`icons/trs.ico`,
`trx.ico`, `trm.ico`, `trc.ico`) and the primary `icons/tarsier.ico` are included for that.

## Package layers

| Layer                  | Packages                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundation             | `@tarsierjs/reactivity`, `@tarsierjs/core`, `@tarsierjs/runtime-dom`                                                                                             |
| Compilation            | `@tarsierjs/compiler`                                                                                                                                            |
| Developer experience   | `@tarsierjs/testing`, `@tarsierjs/router`, `@tarsierjs/cli`, `@tarsierjs/devtools`                                                                               |
| Server, content & data | `@tarsierjs/server-renderer`, `@tarsierjs/content`, `@tarsierjs/data`                                                                                            |
| Application features   | `@tarsierjs/forms`, `@tarsierjs/i18n`, `@tarsierjs/head`, `@tarsierjs/server`, `@tarsierjs/auth`, `@tarsierjs/store`, `@tarsierjs/realtime`, `@tarsierjs/config` |
| Ecosystem & platform   | `@tarsierjs/ui`, `@tarsierjs/motion`, `@tarsierjs/image`, `@tarsierjs/pwa`, `@tarsierjs/adapters`, `@tarsierjs/language-server`                                  |

The [capability map](docs/guide/capabilities.md) lists every package and export.

## Tooling notes

- **TypeScript is pinned to `~6.0.3`.** TypeScript 7.x is the latest release, but
  `typescript-eslint@8.x` only accepts `>=4.8.4 <6.1.0`. Revisit the pin when the lint toolchain
  supports TypeScript 7. `@tarsierjs/compiler` also depends on `typescript` so the compiler API is
  available at runtime.
- **Vite 8 and Vitest 5** power the examples, tests, and docs. VitePress is pinned to
  `2.0.0-alpha.21`, which uses the same Vite 8.4.6 as the root workspace. VitePress 1.6.4 was
  avoided because it pulls Vite 5 and vulnerable `esbuild` / `launch-editor` versions; revisit the
  pin when VitePress 2 reaches stable. Vitest's Oxc transformer is configured to use
  `@tarsierjs/core` as the JSX import source for `.tsx` tests.
- **Install scripts:** the current dependency tree needs no install-script approvals. The previous
  `allowScripts.esbuild` approval was removed once VitePress switched to Vite 8, which has no
  `esbuild` dependency (and therefore no blocked install scripts on npm 12).
- **Prettier + ESLint** own formatting and linting respectively; `eslint-config-prettier` disables
  conflicting rules. Prettier does not know Tarsier extensions (`.trs`, `.trx`, `.trm`, `.trc`), so
  those files are formatted by their editors.

## Known intentionally incomplete

These items are genuinely not implemented yet and are documented as planned:

| Area                      | Current state                                                                                                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publishing                | Packages are `0.1.0` and unpublished; the release workflow is disabled with `if: ${{ false }}`. `scripts/release.ts` and `scripts/verify-packages.ts` throw.                                                                     |
| `scripts/*.ts`            | `scripts/start.mjs` and `scripts/publish.mjs` are implemented; the other build/changelog/clean/generate-types/release/verify orchestration scripts remain placeholders, and root scripts call `tsc -b` and other tools directly. |
| CLI config loading        | `tarsier create` scaffolds `tarsier.config.trc` and `tarsier check` parses `.trc` syntax, but CLI commands do not yet load `.trc` configuration directly (they configure Vite through `@tarsierjs/compiler/vite`).               |
| VS Code extension / LSP   | Declarative extension only: grammars, language configuration, icons, and theme; no LSP client and no Marketplace publish. Windows Explorer file association needs an OS installer.                                               |
| Language server transport | `createLanguageServer` implements diagnostics, completions, definitions, and symbols as a facade; an LSP stdio/JSON-RPC transport is planned.                                                                                    |
| E2E and benchmark suites  | `tests/e2e/README.md` and `tests/benchmarks/README.md` describe planned Playwright/browser and micro-benchmark suites; neither runner is installed or measured yet.                                                              |
| Coverage reporting        | No coverage provider is configured yet.                                                                                                                                                                                          |
| Hydration DOM reuse       | Hydration compares server HTML with client output, reports mismatches, and (by default) fails fast; with `recover: true` it mounts fresh client DOM. Reusing existing server DOM nodes in place is not implemented yet.          |
| Deno docs                 | Packages are Deno-compatible ESM and can be imported with `npm:` specifiers, but dedicated Deno JSX configuration docs and published-package smoke tests are planned.                                                            |
| Release smoke tests       | Published-package smoke tests for npm, pnpm, Yarn, Bun, and Deno (including CLI execution) are planned for the release workflow.                                                                                                 |

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## License

[MIT](./LICENSE) © Jobet P. Casquejo
