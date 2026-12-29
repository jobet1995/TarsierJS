---
title: Testing
---

# Testing Tarsier.js

Tarsier.js uses a layered testing strategy: fast unit tests for each package, compile-time type
tests, integration tests that compose the real built packages, compiler tests for `.trs`/`.trx`/
`.trc` modules, and browser end-to-end tests for the examples once Playwright is wired in.

::: tip Current state
All packages are implemented and covered by unit, type, integration, and compiler tests. Browser
end-to-end and benchmark suites are still planned placeholders under `tests/e2e/` and
`tests/benchmarks/`.
:::

## Layers

| Layer                  | Tool                                                                                   | Location                       | What it proves                                                               |
| ---------------------- | -------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| Unit                   | Vitest (Node or Happy DOM)                                                             | `packages/*/tests/*.test.ts`   | One package's behaviour in isolation                                         |
| Type                   | `tsc --noEmit` + Vitest typecheck                                                      | `tests/type-tests/*.test-d.ts` | Public types accept valid use and reject invalid use                         |
| Integration            | Vitest + Happy DOM                                                                     | `tests/integration/*.test.tsx` | Built packages work together across real boundaries                          |
| Compiler tests         | Vitest                                                                                 | `packages/compiler/tests`      | `.tsx`, `.trs`, `.trx`, `.trc` transforms, scoped CSS, analysis, source maps |
| Browser end-to-end     | Playwright (planned)                                                                   | `tests/e2e/`                   | Real browser behaviour of the examples                                       |
| Benchmarks             | Runner TBD (planned)                                                                   | `tests/benchmarks/`            | Performance regressions in reactivity, rendering, and compiler               |
| Architecture/packaging | `tests/integration/package-manifests.test.ts` + `scripts/verify-packages.ts` (planned) | repository root                | Export maps, ESM metadata, installer compatibility, dependency rules         |

## Test environments

`vitest.config.ts` defaults to **Happy DOM** so DOM tests work without setup. Every test file that
does not need a DOM starts with a Vitest control comment:

```ts
// @vitest-environment node
```

That convention applies to reactivity, core, compiler (including `.trs` SFCs), content, data, forms,
i18n, head, server, auth, store, realtime, config, UI, motion, image, PWA, adapters,
language-server, router, server-renderer, CLI, and devtools tests as appropriate. Happy DOM is used
for `@tarsierjs/runtime-dom`, `@tarsierjs/testing`, router/UI/motion/PWA DOM behavior, and root
integration tests. Platform-neutral package tests that accidentally rely on a browser global fail
immediately instead of passing by luck.

Other conventions:

- **Network:** no real network calls in unit tests. Stub `fetch` with `vi.stubGlobal('fetch', ...)`
  or inject a fake fetch implementation.
- **Filesystem:** use temporary directories (`mkdtemp`) for content-loading and CLI tests; never
  write into the repository.
- **Fixtures:** put real `.tsx`, `.trs`, `.trx`, `.trm` content collection, and API payload fixtures
  under `tests/fixtures/` instead of growing inline strings inside tests.
- **Time:** use `vi.useFakeTimers()` for cache TTLs, scheduling, timeouts, and debounce behaviour.
- **Cleanup:** component tests call `cleanup()` from `@tarsierjs/testing` in `afterEach` when using
  the testing render helper.

## What the test suite covers

- **Foundation:** signals, custom equality, effects, cleanup ordering, memo caching and propagation,
  batching, ownership/`runWithOwner`, `onCleanup`, JSX runtime and element descriptors, component
  rendering, context providers/consumers, app mounting/unmounting, DOM attributes/styles/classes,
  events, directives, dynamic bindings, reactive patching, and renderer adapter boundaries.
- **Compiler:** TypeScript compiler API parsing, TypeScript erasure, automatic JSX lowering,
  reactive thunk generation for intrinsic dynamic attributes/children, static/dynamic JSX analysis,
  code generation with inline source maps, `.trs` parsing errors, scoped CSS rewriting, default
  export validation, and dev-runtime output.
- **Developer experience:** router path/query utilities, route matching (static, params, nested,
  redirects), guards, history adapters, `Link`/`RouterView`, testing render/queries/events/cleanup
  ([Testing API](/api/testing)), devtools inspector/signal/timeline/performance/bridge
  ([Devtools API](/api/devtools)), CLI argument parsing, generators, scaffolds (`create`/`start`),
  templates, and `check` diagnostics ([CLI & commands](/guide/cli)).
- **Server, content & data:** string and streaming SSR, HTML escaping, state serialization, hydration
  mismatch handling and interactive updates after hydration; frontmatter parsing, Markdown
  compilation with headings, `.trm`/`.md` content loading, schema validation, queries and search
  ranking; REST/GraphQL clients, request caching, TTL and deduplication.
- **Application features:** forms (values, dirty/touched state, sync/async validation, submission,
  reset, built-in validators), reactive i18n and interpolation, head descriptors and SSR rendering,
  REST routers, GraphQL handler adapters, middleware/server resolution, sessions/password
  hashing/OAuth+PKCE, stores, realtime WebSocket/SSE behavior, and typed environment config.
- **Ecosystem & platform:** headless UI semantics/keyboard behavior, `Presence` transitions,
  responsive `Image`/`optimizeImage` metadata, PWA manifest/service worker/registration, Node and
  Fetch host adapters, and language-server diagnostics/completions/symbols/definitions.
- **Installer/editor metadata:** package manifests expose ESM-only conditional exports for npm,
  pnpm, Yarn, Bun, and Deno; the VS Code extension maps each Tarsier file type to its own logo and
  grammar assets.

## Integration and end-to-end tests

Integration tests import the **built** packages from `dist/`, which is why `npm test` runs
`npm run build` first:

- mount → signal update → only the targeted DOM node changes → unmount cleanup;
- compiled-style dynamic thunks update attributes and children without re-rendering components;
- `renderToString` → `hydrate` in Happy DOM → interactive client update;
- compiler `.trs` output with scoped CSS, JSX runtime imports, and reactive children;
- package manifest and VS Code extension checks.

Browser end-to-end tests (`tests/e2e/`, Playwright, planned) are intended to run all seven examples
(`counter`, `todo`, `forms`, `context`, `routing`, `cms`, `dashboard`) in a real browser after
building them with the Tarsier Vite plugin. Use them for routing/history, real input events,
hydration, and cross-page flows; keep most logic coverage in Vitest.

## Commands

```sh
npm test                               # build packages, then unit + integration + typecheck
npm run test:watch                     # watch mode (build first; integration tests read dist/)
npm run typecheck                      # tsc -b + tests tsconfig + tooling tsconfig + every workspace
npx vitest run packages/reactivity     # one package
npx vitest run tests/integration       # integration tests only
npx tsc -p tests/tsconfig.json --noEmit  # type tests only
```

## CI and quality gates

- `ci.yml` runs `npm ci`, build, typecheck, lint, `format:check`, tests, and the docs build on Node 24.
  Extend to a Node 22.22 / 24 / 26 matrix when publishing.
- `test.yml` runs the test suite and typecheck; add the Playwright job there once E2E tests exist.
- Add real tests for new behavior and type tests for public API changes. Avoid leaving new
  `it.todo` entries without a tracking issue.
- No coverage provider or thresholds are configured yet. When adding one, require strong coverage for
  `@tarsierjs/reactivity`, `@tarsierjs/core`, and `@tarsierjs/runtime-dom`.
- `scripts/verify-packages.ts` (placeholder) will enforce dependency-graph rules and packed tarball
  contents; keep `npm audit` at zero vulnerabilities.
