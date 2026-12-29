# Changelog

All notable changes to Tarsier.js are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and package-level
changelogs are managed with [Changesets](https://github.com/changesets/changesets). See
[CONTRIBUTING.md](./CONTRIBUTING.md) for how to add a changeset.

## [Unreleased]

### Added

- **Foundation:** `@tarsierjs/reactivity` (signals, effects, eager memos, ownership,
  batching, cleanup, `untrack`), `@tarsierjs/core` (JSX runtime and descriptors, components, context,
  `onMount`/`onCleanup`, app boundary), and `@tarsierjs/runtime-dom` (anchor-based direct DOM renderer,
  attributes, events, directives, refs, fine-grained dynamic bindings, hydration hook).
- **Compilation:** `@tarsierjs/compiler` with TypeScript compiler API parsing, JSX/TS
  transforms, `.trs` SFC parsing and compilation, scoped CSS via `data-tarsier-scope`, reactive
  thunk transform, static/dynamic JSX analysis, code generation with inline source maps,
  diagnostics, and the `@tarsierjs/compiler/vite` plugin for `.trs`, `.trx`, `.tsx`, and `.trc`.
- **Developer experience:** `@tarsierjs/router` (routes, nested matching, params, redirects,
  guards, history adapter, `Link`, `RouterView`), `@tarsierjs/testing` (`render`, `cleanup`, `screen`,
  events, matcher types), `@tarsierjs/cli` (`start`, `create`, `dev`, `build`, `preview`, `check`,
  `generate`, project templates and generators), and `@tarsierjs/devtools` (inspector, component tree, signal
  inspector, timeline, performance monitor, bridge).
- **Server rendering, content, and data:** `@tarsierjs/server-renderer` (`renderToString`,
  `renderToStream`, `escapeHtml`, `serializeState`, `hydrate` with mismatch reporting and recovery),
  `@tarsierjs/content` (collections of `.trm`/`.md` files, YAML frontmatter parser, GFM Markdown
  compiler, filesystem loader, typed queries, deterministic search index with serialization), and
  `@tarsierjs/data` (REST and GraphQL clients, shared TTL request cache with in-flight deduplication,
  platform-neutral fetch contract, structured client errors).
- **Application features:** `@tarsierjs/forms` (reactive form controller, dirty/touched
  tracking, sync/async validators, built-in validators), `@tarsierjs/i18n` (reactive locale signal,
  fallback lookup, interpolation, plural/select formatting), `@tarsierjs/head` (keyed head entries,
  title templates, escaped SSR rendering), `@tarsierjs/server` (REST router, GraphQL handler,
  middleware composition, request dispatch), `@tarsierjs/auth` (sessions, PBKDF2-SHA256 hasher,
  OAuth with state and PKCE S256), `@tarsierjs/store` (named reactive stores with subscriptions),
  `@tarsierjs/realtime` (reactive WebSocket and SSE clients with reconnects), and `@tarsierjs/config`
  (typed env parsing with public-prefix filtering and no ambient `process.env` access).
- **Ecosystem and platform:** `@tarsierjs/ui` (accessible headless `Dialog`, `Menu`, `Tabs`,
  `Tooltip`, `Switch`), `@tarsierjs/motion` (CSS-driven `Presence` with reduced-motion support),
  `@tarsierjs/image` (`Image` plus deterministic build-time optimization planning), `@tarsierjs/pwa`
  (manifest validation, service worker generation, browser registration), `@tarsierjs/adapters`
  (`./node` and `./fetch` subpaths for `@tarsierjs/server`), and `@tarsierjs/language-server` (document
  lifecycle, diagnostics, completions, symbols, definitions; LSP transport planned).
- **Tarsier file types and editor support:** `.trs` components, `.trx` modules, `.trm` Markdown
  content, and `.trc` config, each with its own Tarsier family logo (`.trs` amber `<>`, `.trx`
  sky-blue `{}`, `.trm` mint `#`, `.trc` violet sliders) and `.ico` assets. The declarative VS Code
  extension in `editors/vscode` registers all four languages, contributes the "Tarsier Icons" file
  icon theme, ships its own TextMate grammars (`source.tarsier`, `source.trx`, `source.trm`,
  `source.trc`), and injects Tarsier scopes for import/re-export specifiers into TS/TSX and Tarsier
  grammars. A VS Code LSP client is still planned.
- **Workspace examples:** runnable Vite applications `counter`, `todo`, `forms` (typed reactive
  validation), `context`, `routing`, `dashboard`, and `cms` (raw `.trm` imports, parsing, Markdown
  compilation, author lookup, and live search).
- **One-command startup and default scaffolding:** root `npm start` builds the workspace packages
  (via `prestart`), generates a fresh default project folder structure and starter files in
  `default-app/` from the `basic` template, and starts it with Vite. The CLI adds
  `tarsier start <project>`, which scaffolds a missing/empty project directory with the default
  folder structure and template, starts existing projects without overwriting, and forwards Vite
  options (`--host`, `--port`, `--open`, `--mode`, `--base`). Other examples start from the root with
  `npm start --workspace @tarsier-examples/<name>`. Every example exposes `start` as an alias for
  `dev`, and projects scaffolded by `tarsier create` or `tarsier start` include a `start` script
  (`tarsier start .`).
- **Complete CLI project templates:** `tarsier create` now generates `src/components/`,
  `src/routes/`, and `public/` for every template, with a working `Counter.trs` (basic) or a wired
  router (`NavBar`, `HomePage`, `AboutPage`) for the router template, plus base styles and a
  favicon.
- **Documentation:** VitePress site covering guide, fundamentals, reactivity, advanced guides, API
  references for the core stack and major modules, and package READMEs for all 25 packages, with
  remaining planned work labelled explicitly.
- **Tooling and packaging:** npm workspaces monorepo with strict TypeScript project references, ESM
  packages with conditional `exports`, per-extension logos and grammars, and documented installer
  support for npm, pnpm, Yarn, Bun, and Deno (`npm:` specifiers). Every package is a standard ESM
  package with no package-manager-specific shims.

### Changed

- Upgraded documentation tooling from VitePress `1.6.4` to `2.0.0-alpha.21`, which uses the root
  Vite 8.4.6 workspace dependency and removes the vulnerable Vite 5 / `esbuild` chain.
- Unit, integration, and type tests cover the implemented framework behaviour across all packages.

### Notes

- Packages remain at version `0.1.0` and are not yet published to npm; the release workflow is
  disabled with `if: ${{ false }}`.
- Orchestration scripts in `scripts/` remain placeholders and throw; root scripts call `tsc -b`,
  Vitest, ESLint, and Prettier directly.
- Planned follow-ups: CLI loading of `tarsier.config.trc`, an LSP transport/client for
  `@tarsierjs/language-server`, Playwright E2E and benchmark suites, coverage reporting, published
  package smoke tests, Deno JSX configuration docs, and in-place server DOM reuse during hydration
  (currently hydration compares markup, reports mismatches, and mounts client DOM after recovery).
