# Contributing to Tarsier.js

Thanks for your interest in Tarsier.js! Tarsier.js is a TypeScript-first full-stack framework
covering browser UI, JSX compilation, routing, CMS-like Markdown content, REST and GraphQL data,
forms, i18n, document head management, server API routes, auth, stores, realtime, config, headless
UI, motion, images, PWA, host adapters, editor tooling, CLI, devtools, testing, and server-side
rendering with hydration.

All packages are implemented in this workspace and covered by unit, integration, and type tests.
Packages remain at version `0.1.0` and are not published yet. Contributions that follow the rules
below are welcome.

By participating, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Prerequisites

- Node.js `^22.22.0 || ^24.0.0 || >=26.0.0`
- npm `>=10.9.3`
- Use **npm** only for this repository (one `package-lock.json`). Do not add pnpm, Yarn, or Bun
  lockfiles, and do not add Docker configuration. Published `@tarsierjs/*` packages remain installable
  with npm, pnpm, Yarn, Bun, and Deno (`npm:` specifiers).

## Getting started

```sh
npm install
npm run build
npm run typecheck
npm test
npm run lint
npm run format:check
```

`npm install` uses npm workspaces (`packages/*` and `examples/*`). Workspace packages are linked
into `node_modules/@tarsierjs/*`; internal dependencies use the `"*"` range, which npm resolves to the
local workspace package.

## Package layers

The packages are organised into six implemented layers:

- **Foundation:** `@tarsierjs/reactivity`, `@tarsierjs/core`, `@tarsierjs/runtime-dom`
- **Compilation:** `@tarsierjs/compiler`
- **Developer experience:** `@tarsierjs/testing`, `@tarsierjs/router`, `@tarsierjs/cli`,
  `@tarsierjs/devtools`
- **Server rendering, content, and data:** `@tarsierjs/server-renderer`, `@tarsierjs/content`,
  `@tarsierjs/data`
- **Application features:** `@tarsierjs/forms`, `@tarsierjs/i18n`, `@tarsierjs/head`, `@tarsierjs/server`,
  `@tarsierjs/auth`, `@tarsierjs/store`, `@tarsierjs/realtime`, `@tarsierjs/config`
- **Ecosystem & platform:** `@tarsierjs/ui`, `@tarsierjs/motion`, `@tarsierjs/image`, `@tarsierjs/pwa`,
  `@tarsierjs/adapters`, `@tarsierjs/language-server`

Keep the dependency direction from the [README](./README.md) architecture graph: lower layers must
never import higher-level packages.

## Repository conventions

### TypeScript and ESM

- All framework source is TypeScript (`.ts`, or `.tsx` for JSX examples/components).
- All packages are ESM (`"type": "module"`). Relative imports in package source use `.js`
  extensions, for example `import { createSignal } from './signal/create-signal.js'`.
- `tsconfig.base.json` enables strict mode plus `noImplicitAny`, `strictNullChecks`,
  `strictFunctionTypes`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride`, `noFallthroughCasesInSwitch`, `useUnknownInCatchVariables`,
  `forceConsistentCasingInFileNames`, `verbatimModuleSyntax`, `isolatedModules`,
  `noUnusedLocals`, `noUnusedParameters`, and `noImplicitReturns`.
- Do not use `any` in public APIs. Use `unknown` when the type is not known.
- Keep comments useful: a short file-level comment explaining each module's responsibility.

### Unimplemented paths must fail loudly

- Do not return fake data, silently do nothing, or claim success when behaviour is not implemented.
- Document planned work explicitly (in package READMEs, docs pages, and the root README) and use
  `it.todo(...)` for unimplemented test plans instead of pretending a feature works.
- Errors from public APIs should include the package and operation, for example
  `@tarsierjs/forms: unknown field "email".`
- Scripts in `scripts/` throw until they do real work. Release automation stays disabled until the
  packages are publishable, and packages remain at `0.1.0` until the first release.

### Architecture rules

- **Dependency direction:** `@tarsierjs/reactivity` → `@tarsierjs/core` → `@tarsierjs/runtime-dom`.
  Never import a higher-level package from a lower-level one.
- **No cycles.** Check new dependencies against the graph in the README and each package README.
- **Single ownership implementation.** `@tarsierjs/reactivity` owns ownership and cleanup. Core's
  `src/ownership/index.ts` and `src/lifecycle/on-cleanup.ts` must remain re-exports (or thin
  framework adapters that delegate), never a second implementation.
- **Core is platform-neutral.** `createApp` receives a `RendererAdapter` from `AppOptions`; core
  must not import `@tarsierjs/runtime-dom` or browser-only runtime APIs.
- **SSR is browser-free.** `@tarsierjs/server-renderer` depends only on `@tarsierjs/core` and is
  type-checked without the `DOM` library.
- **Content is Markdown-first and file-based.** `@tarsierjs/content` models content as CMS-like
  collections of Markdown files with frontmatter. Filesystem access happens at build/server time;
  never import browser-only DOM APIs from this package.
- **Data clients are platform-neutral.** `@tarsierjs/data` implements REST and GraphQL clients that
  must work in both the browser and server runtimes. Its TypeScript project omits `DOM` and Node
  types, so do not rely on browser-only or Node-only globals in public APIs.
- **Application and ecosystem modules are platform-neutral.** `@tarsierjs/forms`, `@tarsierjs/i18n`,
  `@tarsierjs/head`, `@tarsierjs/server`, `@tarsierjs/auth`, `@tarsierjs/store`, `@tarsierjs/realtime`,
  `@tarsierjs/config`, `@tarsierjs/ui`, `@tarsierjs/motion`, `@tarsierjs/image`, and
  `@tarsierjs/language-server` must not depend on DOM or Node globals in their public APIs.
- **Host-specific code is isolated.** `@tarsierjs/adapters` holds Node (`./node`) and Fetch (`./fetch`)
  adapters for `@tarsierjs/server` in separate subpaths; `@tarsierjs/pwa` is the only optional module
  that enables `DOM` types for browser registration. No other package should add browser-specific
  dependencies. `@tarsierjs/auth` injects storage through `SessionStore` and never bundles a database
  driver.
- **Compiler uses TypeScript.** Use the TypeScript compiler API for parsing and transforms instead
  of reimplementing a parser or type checker.
- **Keep packages focused.** Do not add dependencies that belong to another package.

### JSX

- The automatic runtime is configured with `"jsx": "react-jsx"` and
  `"jsxImportSource": "@tarsierjs/core"`.
- Runtime entry points are `@tarsierjs/core/jsx-runtime` and `@tarsierjs/core/jsx-dev-runtime`.
- The `JSX` namespace is module-scoped and exported from the runtime modules. Do not add `any` to
  public JSX types.
- With `@tarsierjs/compiler/vite`, dynamic intrinsic attributes and children in `.trs`, `.trx`, and
  `.tsx` files compile into fine-grained reactive thunks. Dynamic component props and child
  components re-render their subtree. Keep this distinction accurate in docs and tests — plain JSX
  without the compiler re-renders components but does not auto-wrap expressions in thunks.

### Single-file components

- `.trs` is the framework's own single-file component extension. It is deliberately code-first
  and minimal: a TypeScript + JSX module whose default export is the component, optionally followed
  by one trailing `@style` section (scoped by default; `@style global` opts out).
- Do not add Vue-style `<template>`/`<script setup>` blocks, compiler macros such as `defineProps`,
  or directive prefixes. Props are ordinary typed function parameters.
- `@style` must be the last section, appear at most once, and start at column 0 on its own line;
  everything after it is CSS.
- Use `.trs` when a component benefits from co-located scoped styles (PascalCase filenames, for
  example `Counter.trs`) and `.tsx` for plain JSX components.
- `.trs` compilation lives in `@tarsierjs/compiler` (`parseSfc`/`compileSfc`) and the Vite plugin.
  Add tests for parser, scoped CSS, reactive transform, and Vite integration changes.

### Tests and type tests

- Vitest: package tests live in `packages/*/tests/*.test.ts`; integration tests live in
  `tests/integration/*.test.tsx`. The full strategy is in `docs/guide/testing.md`.
- Test files that do not touch the DOM must start with `// @vitest-environment node`; this includes
  reactivity, core, compiler (`.trs`), content, data, router, server-renderer, CLI, and devtools
  tests. Happy DOM is reserved for runtime-dom, testing utilities, and integration tests.
- Type tests: `tests/type-tests/*.test-d.ts`, type-checked with `tsc -p tests/tsconfig.json` and
  executed by Vitest typecheck mode.
- `npm test` builds packages first because integration and type tests import the built `dist/`
  entry points. No real network calls or repository writes in tests: stub `fetch` and use temporary
  directories for filesystem tests.
- Add tests with every behaviour change, following the plans in `tests/e2e/README.md` and
  `tests/benchmarks/README.md` when those suites are added. Use `it.todo` only for genuinely
  unimplemented planned behaviour.

### Formatting and linting

```sh
npm run format       # Prettier write
npm run format:check # Prettier check (used in CI)
npm run lint         # ESLint flat config
```

## Changesets

Public packages are versioned with [Changesets](https://github.com/changesets/changesets). When you
change a package in a way that should affect its released version, add a changeset:

```sh
npm run changeset
```

Packages are currently `0.1.0` and unpublished, and the release workflow is disabled; changesets are
still recorded so the first release has accurate notes. Private examples are not published.

## Pull request checklist

- [ ] The change respects the package dependency graph and architecture rules.
- [ ] `npm run build`, `npm run typecheck`, `npm test`, `npm run lint`, and `npm run format:check`
      pass.
- [ ] No dependency cycles or architecture-rule violations were introduced.
- [ ] Unimplemented paths fail clearly; no fake success behaviour was added.
- [ ] Public API types contain no `any`.
- [ ] Documentation (package README, docs page) is updated and does not describe planned work as
      implemented.
- [ ] A changeset was added when a publishable package changed.

## Reporting issues

Open an issue at <https://github.com/jobet1995/tarsierjs/issues> with reproduction steps, expected
behaviour, and the exact commands you ran.
