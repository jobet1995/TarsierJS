---
title: Project structure
---

# Project structure

Tarsier.js is a TypeScript-first full-stack framework organised as an npm workspaces monorepo. All
framework code is written in TypeScript and distributed as ESM packages with declaration files.

```text
tarsierjs/
├── packages/          # Twenty-five @tarsier/* ESM packages (all phases implemented)
├── examples/          # Seven runnable example applications
├── editors/vscode/    # Declarative VS Code extension (icons + grammars for Tarsier file types)
├── docs/              # VitePress documentation (this site)
├── tests/             # Integration, type tests, fixtures, and e2e/benchmark directories
├── scripts/           # Build/release orchestration placeholders (not yet wired)
├── .changeset/        # Changesets configuration
└── .github/workflows/ # CI, test, build, and release (disabled) workflows
```

All six phases are implemented. The examples are runnable with `npm run dev`/`npm run build`
after building the workspace packages; packages remain `0.0.0` and are not yet published to npm.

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

## Packages and phases

| Package                    | Responsibility                                                             | Phase |
| -------------------------- | -------------------------------------------------------------------------- | ----- |
| `@tarsier/reactivity`      | Signals, effects, memos, ownership, cleanup, batching                      | 1     |
| `@tarsier/core`            | Public APIs, components, JSX runtime, context, app                         | 1     |
| `@tarsier/runtime-dom`     | Direct browser DOM renderer                                                | 1     |
| `@tarsier/compiler`        | TypeScript compiler API based JSX and `.trs` / `.trx` / `.trc` compilation | 2     |
| `@tarsier/testing`         | Render helpers and matchers for tests                                      | 3     |
| `@tarsier/router`          | Client-side routing                                                        | 3     |
| `@tarsier/cli`             | Project scaffolding and dev commands                                       | 3     |
| `@tarsier/devtools`        | Inspection, timeline, and performance tooling                              | 3     |
| `@tarsier/server-renderer` | Platform-neutral SSR and hydration                                         | 4     |
| `@tarsier/content`         | CMS-like collections of `.trm` Markdown files                              | 4     |
| `@tarsier/data`            | REST and GraphQL clients with request caching                              | 4     |
| `@tarsier/forms`           | Typed form state, field tracking, validation, submission                   | 5     |
| `@tarsier/i18n`            | Reactive locales, message catalogs, interpolation                          | 5     |
| `@tarsier/head`            | SSR-ready document head and SEO metadata management                        | 5     |
| `@tarsier/server`          | Platform-neutral server, REST routes, GraphQL handler, middleware          | 5     |
| `@tarsier/auth`            | Sessions, password hashing, OAuth providers                                | 5     |
| `@tarsier/store`           | Named reactive global stores                                               | 5     |
| `@tarsier/realtime`        | Reactive WebSocket and Server-Sent Events clients                          | 5     |
| `@tarsier/config`          | Typed validated environment configuration                                  | 5     |
| `@tarsier/ui`              | Headless, accessible UI primitives                                         | 6     |
| `@tarsier/motion`          | CSS-driven presence and transition primitives                              | 6     |
| `@tarsier/image`           | Responsive image component and build-time optimization                     | 6     |
| `@tarsier/pwa`             | Manifest, service worker generation, and registration                      | 6     |
| `@tarsier/adapters`        | Node HTTP and Fetch API host adapters for `@tarsier/server`                | 6     |
| `@tarsier/language-server` | Editor tooling for `.trs`, `.trx`, `.trm`, `.trc`, and Tarsier projects    | 6     |

The browser UI layer (`@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`) comes first,
followed by compilation, developer tooling, and the Phase 4 layers: server rendering
(`@tarsier/server-renderer`), CMS-like Markdown content (`@tarsier/content`), and REST/GraphQL data
(`@tarsier/data`). Phase 5 adds application features — forms, i18n, head, server, auth, store,
realtime, and config. Phase 6 completes the ecosystem with headless UI primitives, motion, images,
PWA, host adapters, and a language-server foundation. Together they cover the full stack, from
direct DOM rendering in the browser to server-side rendering, hydration, and content-driven
applications. See the [Capability map](/guide/capabilities) for every package and export.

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

## TODO

- [ ] Implement `scripts/verify-packages.ts` to check exports, manifests, and the dependency graph
      automatically.
- [ ] Generate this package table from package manifests if it starts drifting.
- [ ] Wire `tarsier.config.trc` loading into `@tarsier/cli` (the file is scaffolded today).
