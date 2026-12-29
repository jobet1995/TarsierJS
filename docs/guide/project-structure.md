---
title: Project structure
---

# Project structure

Tarsier.js is a TypeScript-first full-stack framework organised as an npm workspaces monorepo. All
framework code is written in TypeScript and distributed as ESM packages with declaration files.

```text
tarsierjs/
├── packages/          # Twenty-five @tarsier/* ESM packages (all implemented)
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

| Package                    | Responsibility                                                             |
| -------------------------- | -------------------------------------------------------------------------- |
| `@tarsier/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                      |
| `@tarsier/core`            | Public APIs, components, JSX runtime, context, app                         |
| `@tarsier/runtime-dom`     | Direct browser DOM renderer                                                |
| `@tarsier/compiler`        | TypeScript compiler API based JSX and `.trs` / `.trx` / `.trc` compilation |
| `@tarsier/testing`         | Render helpers and matchers for tests                                      |
| `@tarsier/router`          | Client-side routing                                                        |
| `@tarsier/cli`             | Project start, scaffolding, and dev commands                               |
| `@tarsier/devtools`        | Inspection, timeline, and performance tooling                              |
| `@tarsier/server-renderer` | Platform-neutral SSR and hydration                                         |
| `@tarsier/content`         | CMS-like collections of `.trm` Markdown files                              |
| `@tarsier/data`            | REST and GraphQL clients with request caching                              |
| `@tarsier/forms`           | Typed form state, field tracking, validation, submission                   |
| `@tarsier/i18n`            | Reactive locales, message catalogs, interpolation                          |
| `@tarsier/head`            | SSR-ready document head and SEO metadata management                        |
| `@tarsier/server`          | Platform-neutral server, REST routes, GraphQL handler, middleware          |
| `@tarsier/auth`            | Sessions, password hashing, OAuth providers                                |
| `@tarsier/store`           | Named reactive global stores                                               |
| `@tarsier/realtime`        | Reactive WebSocket and Server-Sent Events clients                          |
| `@tarsier/config`          | Typed validated environment configuration                                  |
| `@tarsier/ui`              | Headless, accessible UI primitives                                         |
| `@tarsier/motion`          | CSS-driven presence and transition primitives                              |
| `@tarsier/image`           | Responsive image component and build-time optimization                     |
| `@tarsier/pwa`             | Manifest, service worker generation, and registration                      |
| `@tarsier/adapters`        | Node HTTP and Fetch API host adapters for `@tarsier/server`                |
| `@tarsier/language-server` | Editor tooling for `.trs`, `.trx`, `.trm`, `.trc`, and Tarsier projects    |

The browser UI layer (`@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`) sits at the
base, followed by compilation, developer tooling, server rendering (`@tarsier/server-renderer`),
CMS-like Markdown content (`@tarsier/content`), and REST/GraphQL data (`@tarsier/data`). Application
features cover forms, i18n, head, server, auth, store, realtime, and config, while the ecosystem
layer adds headless UI primitives, motion, images, PWA, host adapters, and the language-server
foundation. Together they cover the full stack, from direct DOM rendering in the browser to
server-side rendering, hydration, and content-driven applications. See the
[Capability map](/guide/capabilities) for every package and export.

## Dependency direction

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
@tarsier/server-renderer ──► @tarsier/core (no browser-only DOM APIs)
@tarsier/testing         ──► @tarsier/core, @tarsier/runtime-dom
@tarsier/devtools        ──► @tarsier/core, @tarsier/reactivity
@tarsier/cli             ──► development/build tooling
```

Architecture rules (planned to be automated by `scripts/verify-packages.ts`):

- `@tarsier/reactivity` owns the only ownership and cleanup implementation; core only re-exports it.
- `@tarsier/core` never imports `@tarsier/runtime-dom`; the renderer adapter boundary lives in
  `AppOptions`.
- No circular package dependencies.
- SSR code never imports browser-only DOM APIs.
- `@tarsier/content` reads `.trm` Markdown collections at build/server time; `@tarsier/data` must stay
  platform-neutral so the same REST and GraphQL clients work in the browser and during SSR.
- `@tarsier/forms`, `@tarsier/i18n`, `@tarsier/head`, `@tarsier/server`, `@tarsier/auth`,
  `@tarsier/store`, `@tarsier/realtime`, `@tarsier/config`, `@tarsier/ui`, `@tarsier/motion`,
  `@tarsier/image`, and `@tarsier/language-server` are platform-neutral and must not use DOM or Node
  globals in their public APIs.
- Host- or browser-specific code is isolated to dedicated packages: `@tarsier/pwa` enables the
  `DOM` library for registration, and `@tarsier/adapters` is split into `./node` and `./fetch`
  subpaths so neither host bundles the other.
