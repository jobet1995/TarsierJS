---
title: Project structure
---

# Project structure

Tarsier.js is a TypeScript-first full-stack framework organised as an npm workspaces monorepo. All
framework code is written in TypeScript and distributed as ESM packages with declaration files.

```text
tarsierjs/
├── packages/          # Twenty-five @jobet1995/* ESM packages (all implemented)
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
| `@jobet1995/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                      |
| `@jobet1995/core`            | Public APIs, components, JSX runtime, context, app                         |
| `@jobet1995/runtime-dom`     | Direct browser DOM renderer                                                |
| `@jobet1995/compiler`        | TypeScript compiler API based JSX and `.trs` / `.trx` / `.trc` compilation |
| `@jobet1995/testing`         | Render helpers and matchers for tests                                      |
| `@jobet1995/router`          | Client-side routing                                                        |
| `@jobet1995/cli`             | Project start, scaffolding, and dev commands                               |
| `@jobet1995/devtools`        | Inspection, timeline, and performance tooling                              |
| `@jobet1995/server-renderer` | Platform-neutral SSR and hydration                                         |
| `@jobet1995/content`         | CMS-like collections of `.trm` Markdown files                              |
| `@jobet1995/data`            | REST and GraphQL clients with request caching                              |
| `@jobet1995/forms`           | Typed form state, field tracking, validation, submission                   |
| `@jobet1995/i18n`            | Reactive locales, message catalogs, interpolation                          |
| `@jobet1995/head`            | SSR-ready document head and SEO metadata management                        |
| `@jobet1995/server`          | Platform-neutral server, REST routes, GraphQL handler, middleware          |
| `@jobet1995/auth`            | Sessions, password hashing, OAuth providers                                |
| `@jobet1995/store`           | Named reactive global stores                                               |
| `@jobet1995/realtime`        | Reactive WebSocket and Server-Sent Events clients                          |
| `@jobet1995/config`          | Typed validated environment configuration                                  |
| `@jobet1995/ui`              | Headless, accessible UI primitives                                         |
| `@jobet1995/motion`          | CSS-driven presence and transition primitives                              |
| `@jobet1995/image`           | Responsive image component and build-time optimization                     |
| `@jobet1995/pwa`             | Manifest, service worker generation, and registration                      |
| `@jobet1995/adapters`        | Node HTTP and Fetch API host adapters for `@jobet1995/server`              |
| `@jobet1995/language-server` | Editor tooling for `.trs`, `.trx`, `.trm`, `.trc`, and Tarsier projects    |

The browser UI layer (`@jobet1995/reactivity`, `@jobet1995/core`, `@jobet1995/runtime-dom`) sits at the
base, followed by compilation, developer tooling, server rendering (`@jobet1995/server-renderer`),
CMS-like Markdown content (`@jobet1995/content`), and REST/GraphQL data (`@jobet1995/data`). Application
features cover forms, i18n, head, server, auth, store, realtime, and config, while the ecosystem
layer adds headless UI primitives, motion, images, PWA, host adapters, and the language-server
foundation. Together they cover the full stack, from direct DOM rendering in the browser to
server-side rendering, hydration, and content-driven applications. See the
[Capability map](/guide/capabilities) for every package and export.

## Dependency direction

```text
@jobet1995/reactivity
        ↑
    @jobet1995/core
        ↑
 @jobet1995/runtime-dom

@jobet1995/compiler ──► typescript (compiler API)
@jobet1995/router          ──► @jobet1995/core, @jobet1995/runtime-dom
@jobet1995/content         ──► .trm Markdown files (CMS-like collections; build/server I/O)
@jobet1995/data            ──► REST & GraphQL APIs (platform-neutral clients)
@jobet1995/forms           ──► @jobet1995/reactivity
@jobet1995/i18n            ──► @jobet1995/reactivity
@jobet1995/head            ──► document head descriptors (no DOM globals)
@jobet1995/server          ──► REST & GraphQL API routes, middleware
@jobet1995/auth            ──► session/OAuth interfaces (storage injected, no DB driver)
@jobet1995/store           ──► @jobet1995/reactivity
@jobet1995/realtime        ──► @jobet1995/reactivity
@jobet1995/config          ──► typed env records (no process globals)
@jobet1995/ui, motion, image ──► @jobet1995/core
@jobet1995/pwa             ──► build-time manifest/service worker + browser registration
@jobet1995/adapters        ──► @jobet1995/server (./node and ./fetch subpaths)
@jobet1995/language-server ──► @jobet1995/compiler (diagnostics)
@jobet1995/server-renderer ──► @jobet1995/core (no browser-only DOM APIs)
@jobet1995/testing         ──► @jobet1995/core, @jobet1995/runtime-dom
@jobet1995/devtools        ──► @jobet1995/core, @jobet1995/reactivity
@jobet1995/cli             ──► development/build tooling
```

Architecture rules (planned to be automated by `scripts/verify-packages.ts`):

- `@jobet1995/reactivity` owns the only ownership and cleanup implementation; core only re-exports it.
- `@jobet1995/core` never imports `@jobet1995/runtime-dom`; the renderer adapter boundary lives in
  `AppOptions`.
- No circular package dependencies.
- SSR code never imports browser-only DOM APIs.
- `@jobet1995/content` reads `.trm` Markdown collections at build/server time; `@jobet1995/data` must stay
  platform-neutral so the same REST and GraphQL clients work in the browser and during SSR.
- `@jobet1995/forms`, `@jobet1995/i18n`, `@jobet1995/head`, `@jobet1995/server`, `@jobet1995/auth`,
  `@jobet1995/store`, `@jobet1995/realtime`, `@jobet1995/config`, `@jobet1995/ui`, `@jobet1995/motion`,
  `@jobet1995/image`, and `@jobet1995/language-server` are platform-neutral and must not use DOM or Node
  globals in their public APIs.
- Host- or browser-specific code is isolated to dedicated packages: `@jobet1995/pwa` enables the
  `DOM` library for registration, and `@jobet1995/adapters` is split into `./node` and `./fetch`
  subpaths so neither host bundles the other.
