# Changelog

All notable changes to Tarsier.js are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and package-level
changelogs are managed with [Changesets](https://github.com/changesets/changesets). See
[CONTRIBUTING.md](./CONTRIBUTING.md) for how to add a changeset.

## [Unreleased]

### Added

- Initial npm workspaces monorepo: `packages/*` and `examples/*`, ESM packages, strict shared
  TypeScript configuration, and project references across all twenty-five packages.
- Twenty-five `@tarsier/*` packages with placeholder source modules, typed stub exports, tests, and
  package READMEs: `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`,
  `@tarsier/compiler`, `@tarsier/router`, `@tarsier/content`, `@tarsier/data`, `@tarsier/forms`,
  `@tarsier/i18n`, `@tarsier/head`, `@tarsier/server`, `@tarsier/auth`, `@tarsier/store`,
  `@tarsier/realtime`, `@tarsier/config`, `@tarsier/ui`, `@tarsier/motion`, `@tarsier/image`,
  `@tarsier/pwa`, `@tarsier/adapters`, `@tarsier/language-server`, `@tarsier/server-renderer`,
  `@tarsier/cli`, `@tarsier/devtools`, and `@tarsier/testing`.
- Automatic JSX runtime type surface for `@tarsier/core/jsx-runtime` and
  `@tarsier/core/jsx-dev-runtime`, with a module-scoped `JSX` namespace and typed HTML/SVG intrinsic
  elements.
- Renderer adapter boundary (`RendererAdapter`, `AppOptions`) keeping `@tarsier/core` platform
  neutral and free of runtime-dom imports.
- VitePress documentation site with guide, fundamentals, reactivity, advanced, and API placeholder
  pages.
- Root test structure: integration tests, TypeScript type tests, fixtures, and E2E/benchmark README
  placeholders.
- Tooling configuration: ESLint flat config, Prettier, EditorConfig, Vitest + Happy DOM, Changesets,
  and GitHub Actions workflows (`ci.yml`, `test.yml`, `build.yml`, disabled `release.yml`).
- Seven placeholder example applications: `counter`, `todo`, `forms`, `context`, `routing`,
  `dashboard`, and `cms`.
- Tarsier.js logo: a hand-authored SVG tarsier emblem (`docs/public/logo.svg`) wired into the
  VitePress nav bar and favicon and shown in the root README.
- `.trs` single-file component format: code-first and deliberately simpler than Vue SFCs — a
  TypeScript + JSX module whose default export is the component, with one optional trailing `@style`
  section (scoped by default; `@style global` opts out), and no `<template>`/`<script>` blocks,
  compiler macros, or directives. Includes `parseSfc`/`compileSfc` placeholders and SFC types in
  `@tarsier/compiler`, sample `.trs` files in the counter, todo, and cms examples, and the
  Single-file components documentation page.
- Phase 5 application features as placeholder packages: `@tarsier/forms` (typed form state and
  validators), `@tarsier/i18n` (reactive locales, message catalogs, interpolation), `@tarsier/head`
  (SSR-ready document head descriptors and rendering), `@tarsier/server` (platform-neutral REST
  routes, GraphQL endpoint handler, middleware, and server runtime), `@tarsier/auth` (sessions,
  password hashing, OAuth providers), `@tarsier/store` (named reactive stores), `@tarsier/realtime`
  (WebSocket and Server-Sent Events clients), and `@tarsier/config` (typed environment
  configuration). Added the Forms & validation, Internationalization, Head & SEO, and Server & API
  routes documentation and API pages.
- Phase 6 ecosystem and platform modules as placeholder packages: `@tarsier/ui` (headless
  accessible primitives), `@tarsier/motion` (`Presence` transitions), `@tarsier/image` (responsive
  images and build-time optimization), `@tarsier/pwa` (manifest, service worker, registration),
  `@tarsier/adapters` (Node and Fetch host adapters as subpaths), and `@tarsier/language-server`
  (editor tooling foundation). Added the Ecosystem modules page.
- Content search API in `@tarsier/content`: `buildSearchIndex` with `SearchIndex`,
  `SearchDocument`, `SearchResult`, and `SearchOptions` types.
- Design principles (differentiation manifesto) and the complete capability map documentation pages,
  linked from the README and sidebar.
- Tarsier file types for framework files, documented on the new File types guide page:
  - `.trs` — Tarsier component (TypeScript + JSX, optional trailing `@style` section).
  - `.trx` — Tarsier module for app entries (`src/main.trx`), app shells (`src/app.trx`), and shared
    JSX modules.
  - `.trm` — Tarsier Markdown content for CMS collections (`content/**/*.trm`; `.md` remains
    accepted).
  - `.trc` — Tarsier project config (`tarsier.config.trc`).
    All seven examples now use `.trx` app modules, `tarsier.config.trc`, and `.trm` content files.
    Framework package source stays `.ts`, and plain `.ts`/`.tsx`/`.md` files remain supported.
- Declarative VS Code extension in `editors/vscode`: registers all four Tarsier file types —
  `.trs` (`tarsier`), `.trx` (`tarsier-tsx`), `.trm` (`tarsier-markdown`), and `.trc`
  (`tarsier-config`) — with the Tarsier logo as their file icon (`contributes.languages[].icon` +
  `icons/tarsier.png`), a "Tarsier Icons" file icon theme mapping all four extensions, language
  configuration, and `tarsier.svg` / `tarsier.ico` assets. No runtime code or LSP client yet.
- Tarsier's own TextMate grammars in `editors/vscode/syntaxes/`:
  - `source.tarsier` (`tarsier.tmLanguage.json`) owns the `.trs` layout — `@style` / `@style global`
    directives and Tarsier imports — while embedding TSX syntax (`source.tsx`) for code and CSS
    syntax (`source.css`) after `@style`.
  - `source.trx` for `.trx` modules (Tarsier imports + embedded `source.tsx`), `source.trm` for
    `.trm` Markdown (YAML frontmatter + embedded `text.html.markdown`), and `source.trc` for `.trc`
    config (Tarsier imports + embedded `source.ts`).
  - `tarsier.injection` is injected into `source.ts` / `source.tsx` via `injectTo`, layering
    Tarsier import scopes (`@tarsier/*`, `*.trs`, `*.trx`) onto TypeScript/TSX files without
    replacing their built-in syntax. Import scopes: `support.module.tarsier` and
    `support.module.tarsier-file`.
- Full-stack content and data layers: `@tarsier/content` (CMS-like Markdown collections,
  frontmatter, typed queries), `@tarsier/data` (REST and GraphQL clients with a shared request
  cache), the `examples/cms` `.trm` Markdown content tree (`posts`, `pages`, `authors`), and the
  Content & CMS / REST & GraphQL guide and API pages.

### Changed

- Testing layout: platform-neutral package test suites (reactivity, core, compiler, content, data,
  router, server-renderer, CLI, devtools) now start with `// @vitest-environment node`; Happy DOM is
  reserved for runtime-dom, testing-utility, and integration tests. Added the `docs/guide/testing.md`
  strategy guide covering unit, type, fixture, integration, E2E, benchmark, and CI layers.
- Upgraded documentation tooling from VitePress `1.6.4` to `2.0.0-alpha.21`, which uses the root
  Vite 8.4.6 workspace dependency. This removes the vulnerable Vite 5 / `esbuild` chain
  (`GHSA-67mh-4wv8-2f99`, `GHSA-p4f5-76q4-ffq7`, and related advisories) from the dependency tree;
  `npm audit` now reports zero vulnerabilities. Removed the `allowScripts.esbuild` approval because
  `esbuild` is no longer installed.

### Notes

- No framework functionality is implemented yet. Runtime exports throw "not implemented" errors and
  packages remain at version `0.0.0` (unpublished).
- Scripts in `scripts/` are placeholders that throw; release automation is disabled.
- Unified the starter root `package.json` metadata and corrected its keyword list while preserving
  the project author, license, and repository links.
