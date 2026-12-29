---
title: Project structure
---

# Project structure

Tarsier.js is a TypeScript-first full-stack framework organised as an npm workspaces monorepo. All
framework code is written in TypeScript and distributed as ESM packages with declaration files.

```text
tarsierjs/
├── packages/          # Twenty-five @tarsierjs/* ESM packages (all implemented)
├── examples/          # Seven runnable example applications
├── default-app/       # Generated default starter from `npm start` (recreated each run; gitignored)
├── editors/vscode/    # Declarative VS Code extension (icons + grammars for Tarsier file types)
├── docs/              # VitePress documentation (this site)
├── tests/             # Integration, type tests, fixtures, and e2e/benchmark directories
├── scripts/           # start.mjs (used by `npm start`) plus release orchestration placeholders
├── .changeset/        # Changesets configuration
└── .github/workflows/ # CI, test, build, and release (disabled) workflows
```

All packages are implemented. Root `npm start` builds the packages, generates the default project
structure in `default-app/`, and starts it with Vite. The bundled examples are runnable with
`npm start`/`npm run dev` and `npm run build` after building the workspace packages; packages remain
`0.1.0` and are not yet published to npm. Applications created with `tarsier create` or
`tarsier start` also receive the standard folder structure (`src/components/`, `src/routes/`,
`public/`) and default starter files. See [CLI & project commands](/guide/cli) for the generated
folder tree and template details.

## Tarsier file types

Framework files in applications use Tarsier extensions; framework package source stays `.ts` so
`tsc`, npm, and editors keep working.

| Extension | Name              | Purpose                                                               |
| --------- | ----------------- | --------------------------------------------------------------------- |
| `.trs`    | Tarsier component | TypeScript + JSX component with an optional trailing `@style` section |
| `.trx`    | Tarsier module    | App entry (`main.trx`), app shell (`app.trx`), shared JSX modules     |
| `.trm`    | Tarsier Markdown  | CMS content collections under `content/` (`.md` also accepted)        |
| `.trc`    | Tarsier config    | Project configuration (`tarsier.config.trc`)                          |

See [File types](/guide/file-types) for syntax examples, standard-file compatibility, and tooling
status. The `editors/vscode` extension provides icons, language ids, and grammars for all four
extensions.

## Packages and layers

| Package                      | Responsibility                                                             |
| ---------------------------- | -------------------------------------------------------------------------- |
| `@tarsierjs/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                      |
| `@tarsierjs/core`            | Public APIs, components, JSX runtime, context, app                         |
| `@tarsierjs/runtime-dom`     | Direct browser DOM renderer                                                |
| `@tarsierjs/compiler`        | TypeScript compiler API based JSX and `.trs` / `.trx` / `.trc` compilation |
| `@tarsierjs/testing`         | Render helpers and matchers for tests                                      |
| `@tarsierjs/router`          | Client-side routing                                                        |
| `@tarsierjs/cli`             | Project start, scaffolding, and dev commands                               |
| `@tarsierjs/devtools`        | Inspection, timeline, and performance tooling                              |
| `@tarsierjs/server-renderer` | Platform-neutral SSR and hydration                                         |
| `@tarsierjs/content`         | CMS-like collections of `.trm` Markdown files                              |
| `@tarsierjs/data`            | REST and GraphQL clients with request caching                              |
| `@tarsierjs/forms`           | Typed form state, field tracking, validation, submission                   |
| `@tarsierjs/i18n`            | Reactive locales, message catalogs, interpolation                          |
| `@tarsierjs/head`            | SSR-ready document head and SEO metadata management                        |
| `@tarsierjs/server`          | Platform-neutral server, REST routes, GraphQL handler, middleware          |
| `@tarsierjs/auth`            | Sessions, password hashing, OAuth providers                                |
| `@tarsierjs/store`           | Named reactive global stores                                               |
| `@tarsierjs/realtime`        | Reactive WebSocket and Server-Sent Events clients                          |
| `@tarsierjs/config`          | Typed validated environment configuration                                  |
| `@tarsierjs/ui`              | Headless, accessible UI primitives                                         |
| `@tarsierjs/motion`          | CSS-driven presence and transition primitives                              |
| `@tarsierjs/image`           | Responsive image component and build-time optimization                     |
| `@tarsierjs/pwa`             | Manifest, service worker generation, and registration                      |
| `@tarsierjs/adapters`        | Node HTTP and Fetch API host adapters for `@tarsierjs/server`              |
| `@tarsierjs/language-server` | Editor tooling for `.trs`, `.trx`, `.trm`, `.trc`, and Tarsier projects    |

The browser UI layer (`@tarsierjs/reactivity`, `@tarsierjs/core`, `@tarsierjs/runtime-dom`) sits at the
base, followed by compilation, developer tooling, server rendering (`@tarsierjs/server-renderer`),
CMS-like Markdown content (`@tarsierjs/content`), and REST/GraphQL data (`@tarsierjs/data`). Application
features cover forms, i18n, head, server, auth, store, realtime, and config, while the ecosystem
layer adds headless UI primitives, motion, images, PWA, host adapters, and the language-server
foundation. Together they cover the full stack, from direct DOM rendering in the browser to
server-side rendering, hydration, and content-driven applications. See the
[Capability map](/guide/capabilities) for every package and export.

## Dependency direction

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
@tarsierjs/server-renderer ──► @tarsierjs/core (no browser-only DOM APIs)
@tarsierjs/testing         ──► @tarsierjs/core, @tarsierjs/runtime-dom
@tarsierjs/devtools        ──► @tarsierjs/core, @tarsierjs/reactivity
@tarsierjs/cli             ──► development/build tooling
```

Architecture rules (planned to be automated by `scripts/verify-packages.ts`):

- `@tarsierjs/reactivity` owns the only ownership and cleanup implementation; core only re-exports it.
- `@tarsierjs/core` never imports `@tarsierjs/runtime-dom`; the renderer adapter boundary lives in
  `AppOptions`.
- No circular package dependencies.
- SSR code never imports browser-only DOM APIs.
- `@tarsierjs/content` reads `.trm` Markdown collections at build/server time; `@tarsierjs/data` must stay
  platform-neutral so the same REST and GraphQL clients work in the browser and during SSR.
- `@tarsierjs/forms`, `@tarsierjs/i18n`, `@tarsierjs/head`, `@tarsierjs/server`, `@tarsierjs/auth`,
  `@tarsierjs/store`, `@tarsierjs/realtime`, `@tarsierjs/config`, `@tarsierjs/ui`, `@tarsierjs/motion`,
  `@tarsierjs/image`, and `@tarsierjs/language-server` are platform-neutral and must not use DOM or Node
  globals in their public APIs.
- Host- or browser-specific code is isolated to dedicated packages: `@tarsierjs/pwa` enables the
  `DOM` library for registration, and `@tarsierjs/adapters` is split into `./node` and `./fetch`
  subpaths so neither host bundles the other.
