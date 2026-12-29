# Changelog

All notable changes to Tarsier.js are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and package-level
changelogs are managed with [Changesets](https://github.com/changesets/changesets). See
[CONTRIBUTING.md](./CONTRIBUTING.md) for how to add a changeset.

## [Unreleased]

### Added

- Initial npm workspaces monorepo: `packages/*` and `examples/*`, ESM packages, strict shared
  TypeScript configuration, and project references across all eleven packages.
- Eleven `@tarsier/*` packages with placeholder source modules, typed stub exports, tests, and
  package READMEs: `@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`,
  `@tarsier/compiler`, `@tarsier/router`, `@tarsier/content`, `@tarsier/data`,
  `@tarsier/server-renderer`, `@tarsier/cli`, `@tarsier/devtools`, and `@tarsier/testing`.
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
- Full-stack content and data layers: `@tarsier/content` (CMS-like Markdown collections,
  frontmatter, typed queries), `@tarsier/data` (REST and GraphQL clients with a shared request
  cache), the `examples/cms` Markdown content tree (`posts`, `pages`, `authors`), and the
  Content & CMS / REST & GraphQL guide and API pages.

### Changed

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
