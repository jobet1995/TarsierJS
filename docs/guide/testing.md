---
title: Testing
---

# Testing Tarsier.js

Tarsier.js uses a layered testing strategy: fast unit tests for each package, compile-time type
tests, integration tests that compose the real built packages, compiler fixture tests for `.trs`
components and `.trx` / `.trc` modules, and — once examples can boot — browser end-to-end tests.

::: warning Current state
No framework behaviour is implemented yet. Today's suite verifies **scaffolding behaviour**
(placeholder functions throw the documented errors, the renderer boundary resolves, ownership is
re-exported from a single source), checks public types, and records planned behaviour as `it.todo`
entries. No test claims a feature works.
:::

## Layers

| Layer                  | Tool                                   | Location                                     | What it proves                                                             |
| ---------------------- | -------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------- |
| Unit                   | Vitest (Node or Happy DOM)             | `packages/*/tests/*.test.ts`                 | One package's behaviour in isolation                                       |
| Type                   | `tsc --noEmit` + Vitest typecheck      | `tests/type-tests/*.test-d.ts`               | Public types accept valid use and reject invalid use                       |
| Integration            | Vitest + Happy DOM                     | `tests/integration/*.test.tsx`               | Built packages work together across real boundaries                        |
| Compiler fixtures      | Vitest + snapshots                     | `tests/fixtures/`, `packages/compiler/tests` | `.tsx`, `.trs`, `.trx`, `.trc` compile to expected ESM/CSS and diagnostics |
| Browser end-to-end     | Playwright (planned)                   | `tests/e2e/`                                 | Real browser behaviour of the examples                                     |
| Benchmarks             | Runner TBD (planned)                   | `tests/benchmarks/`                          | Performance regressions in reactivity, rendering, and compiler             |
| Architecture/packaging | `scripts/verify-packages.ts` (planned) | repository root                              | Dependency rules, exports, `npm pack` contents, clean build                |

## Test environments

`vitest.config.ts` defaults to **Happy DOM** so DOM tests work without setup. Every test file that
does not need a DOM starts with a Vitest control comment:

```ts
// @vitest-environment node
```

That convention applies to reactivity, core, compiler (including `.trs` SFCs), content, data, forms,
i18n, head, server, auth, store, realtime, config, ui, motion, image, pwa, adapters,
language-server, router, server-renderer, CLI, and devtools tests. Happy DOM is reserved for
`@tarsier/runtime-dom`, `@tarsier/testing`, and root integration tests. If a platform-neutral
package accidentally relies on a browser global (for example `document` or `window`), its
Node-environment tests fail immediately instead of passing by luck.

Other conventions:

- **Network:** no real network calls in unit tests. Stub `fetch` with `vi.stubGlobal('fetch', ...)`
  or inject a fake fetch implementation.
- **Filesystem:** use temporary directories (`mkdtemp`) for content-loading and CLI tests; never
  write into the repository.
- **Fixtures:** put real `.tsx`, `.trs`, `.trx`, `.trm` content collection, and API payload fixtures
  under `tests/fixtures/` instead of growing inline strings inside tests.
- **Time:** use `vi.useFakeTimers()` for cache TTLs, scheduling, and debounce behaviour.
- **Cleanup:** component tests call `cleanup()` from `@tarsier/testing` in `afterEach` once it is
  implemented.

## What each package must test

### Foundation (Phase 1)

- **`@tarsier/reactivity`** — signal read/write/equality; dynamic dependency tracking (conditional
  reads and dropped dependencies); effect scheduling, batching, cleanup, and error propagation; memo
  caching; ownership (`createRoot`, `getOwner`, `runWithOwner`, disposal order); `untrack`.
- **`@tarsier/core`** — JSX factories/element descriptors; component invocation with props, children,
  and keys; context defaults, providers, and nearest-provider lookup; lifecycle ordering (`onMount`
  after mount, cleanup before unmount/re-render); ownership re-exports stay identical to
  reactivity; `createApp` only talks to a fake `RendererAdapter`.
- **`@tarsier/runtime-dom`** — element, text, and fragment creation; attribute vs. property vs.
  class/style updates; event listener add/remove; `show` and `ref`; dynamic child and attribute
  bindings update **only** the affected DOM nodes (assert sibling node identity with
  `MutationObserver` or reference equality); mount/unmount disposes owners and leaves no listeners
  behind.

### Compilation (Phase 2)

- **`@tarsier/compiler`** — TypeScript compiler API parsing and transform snapshots; static vs.
  dynamic JSX analysis; diagnostics and formatting; the Vite plugin transforms `.tsx`, `.trs`,
  `.trx`, and `.trc` imports into ESM; source maps.
- **`.trs` single-file components** — `parseSfc` splits code and style at a column-0 `@style` or
  `@style global` line (and rejects markers that are not at column 0 or appear more than once, and
  returns `style: null` when absent). `compileSfc` compiles the default export as the component,
  rewrites scoped selectors with a stable scope id, leaves `@style global` unchanged, returns `css`
  or `null`, and reports a clear error when there is no default export. Fixture components under
  `tests/fixtures/sfc/` should cover: no style, scoped style, global style, nested JSX, TypeScript
  features, and malformed files. Snapshot both compiled `code` and `css`.

### Full-stack layers (Phases 3–4)

- **`@tarsier/router`** — path and query parsing; static, dynamic, and nested matching; guards
  (sync, async, cancellation); history adapter with a fake history; `<Link>` and `<RouterView>`
  rendered into real DOM (Happy DOM).
- **`@tarsier/content`** — frontmatter and body parsing; Markdown compilation, heading extraction,
  and HTML escaping; loading fixture collections from disk (ignore non-Markdown files, slug
  generation, schema validation); typed `getCollection`; malformed files fail with file/line
  context. `buildSearchIndex` is tested for deterministic indexing, collection filters,
  title-over-body ranking, excerpts, empty queries, and index serialisation for static builds.
  Fixtures (`.trm` files, plus `.md` compatibility cases) should live under
  `tests/fixtures/content/` (`posts`, `pages`, `authors`) and mirror `examples/cms/content/`.
- **`@tarsier/data`** — REST client against a fake `fetch` (base URL, path, query, merged headers,
  JSON body, response parsing, non-2xx errors); GraphQL client (document, typed variables,
  `operationName`, headers, GraphQL errors, partial data); request cache (get/set/delete/clear, TTL
  with fake timers, concurrent request deduplication). Runs in the Node environment to prove it does
  not depend on browser globals.
- **`@tarsier/server-renderer`** — `renderToString` escaping and structure; stream chunk order;
  state serialisation round-trip; hydration reuses server markup with zero mismatch, then client
  updates work; mismatches are reported through `HydrationOptions.onMismatch`.
- **`@tarsier/testing`** — dogfood the helpers against the real runtime: `render`, `cleanup`,
  `screen`, event helpers, and matchers. Runs in Happy DOM.
- **`@tarsier/devtools`** — inspector collects component, signal, timeline, and performance data only
  while running; bridge connect/disconnect lifecycle; negligible overhead when disabled.
- **`@tarsier/cli`** — argument parsing and dispatch in-process; generators write the expected file
  tree into a temporary directory (snapshot the tree); refuse to overwrite existing files; non-zero
  exit codes and messages for failures; a `bin` smoke test for `tarsier`.

### Application features (Phase 5)

- **`@tarsier/forms`** — `createForm` initial values, dirty/touched tracking, validators run in
  order (sync and async), first error reporting, submit only when valid, reset; built-in validators
  (`required`, `minLength`, `maxLength`, `pattern`, `email`) return structured `ValidationResult`
  values; field state is reactive through signals. Runs in the Node environment.
- **`@tarsier/i18n`** — reactive locale accessor, `setLocale`, message lookup with fallback locale
  then key, named `{placeholder}` interpolation in `formatMessage` (missing-parameter and escaping
  rules), locale list, SSR-safe operation. Runs in the Node environment.
- **`@tarsier/head`** — add/replace/remove/clear entries, deduplication by `key`, title templates
  and default title, deterministic ordering, escaped `renderHead` output for SSR, and no
  `document` usage. Runs in the Node environment.
- **`@tarsier/server`** — REST route matching by method/path, `:param` extraction, method mismatch,
  unmatched requests returning `null`; GraphQL handler context, JSON responses, and error mapping;
  middleware order and short-circuiting; server resolution order (middleware → REST → GraphQL →
  fallback) with 404/500 behaviour. Runs in the Node environment.
- **`@tarsier/auth`** — session creation/lookup/expiry/destroy with an in-memory `SessionStore`,
  password hashing/verification with a fake hasher, OAuth authorization URL (state + PKCE) and
  token exchange against a mocked fetch. Runs in the Node environment.
- **`@tarsier/store`** — initial state, immutable `setState` merges, change-only subscriber
  notifications, `reset`, and per-request isolation during SSR. Runs in the Node environment.
- **`@tarsier/realtime`** — connect/disconnect/reconnect with a fake WebSocket, channel
  subscriptions/unsubscribe, SSE frame parsing including multi-line data and `Last-Event-ID`.
  Runs in the Node environment.
- **`@tarsier/config`** — parsing/validation with aggregated errors, `getPublic` exposing only
  prefixed keys, and no direct `process.env` access. Runs in the Node environment.

### Ecosystem and platform modules (Phase 6)

- **`@tarsier/ui`** — ARIA attributes, keyboard interaction, and focus management for Dialog, Menu,
  Tabs, Tooltip, and Switch; behavior tests run in Happy DOM and only affected attributes update.
- **`@tarsier/motion`** — `Presence` mount/unmount timing around leave transitions, preset classes
  and duration, `transition="none"`, and `prefers-reduced-motion` handling (Happy DOM).
- **`@tarsier/image`** — `Image` alt/layout/loading/priority markup, `srcset`/`sizes` from the
  manifest, and `optimizeImage` output hashing, widths, formats, and quality.
- **`@tarsier/pwa`** — manifest validation, service worker precache list + cache versioning +
  runtime caching rules, offline fallback, and SSR-safe `registerServiceWorker` no-op.
- **`@tarsier/adapters`** — `toNodeHandler` with real `node:http` request/response mocks (Node env)
  and `toFetchHandler` with standard `Request`/`Response`; header/query/body mapping and 500 errors.
- **`@tarsier/language-server`** — diagnostics for `.trs`/`.trx`/`.trc`/`.tsx` through `@tarsier/compiler`,
  completions, symbols, go-to-definition, and clean disposal (Node env).

## Integration and end-to-end tests

Integration tests import the **built** packages from `dist/`, which is why `npm test` runs
`npm run build` first:

- mount → signal update → only the targeted DOM node changes → unmount cleanup;
- `renderToString` → `hydrate` in Happy DOM → interactive client update;
- a `.trs` fixture compiled through `compileSfc` / the Vite plugin → mounted component → scoped
  style applied;
- Markdown content from a fixture collection + mocked REST/GraphQL data → server-rendered HTML →
  hydration without refetching;
- `createHead` → `renderHead` during SSR → client hydration reconciles head tags, and a form
  validated by `@tarsier/forms` submits through a mocked `@tarsier/data` client.

Browser end-to-end tests (`tests/e2e/`, Playwright, planned) run all seven examples (`counter`,
`todo`, `forms`, `context`, `routing`, `cms`, `dashboard`) in a real browser after building them
with the Tarsier Vite plugin. Use them for routing/history, real input events, hydration, and
cross-page flows; keep most logic coverage in Vitest.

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

- `ci.yml` runs `npm ci`, build, typecheck, lint, `format:check`, tests, and the docs build on Node 24. Extend to a Node 22.22 / 24 / 26 matrix once implementation starts.
- `test.yml` runs the test suite and typecheck; add the Playwright job there once examples can boot.
- A feature pull request should replace the relevant `it.todo` entries with real tests, add type
  tests for public API changes, and not leave new `it.todo` entries without a tracking phase.
- No coverage provider or thresholds are configured yet. When implementation starts, add
  `@vitest/coverage-v8` and require strong coverage for `@tarsier/reactivity`, `@tarsier/core`, and
  `@tarsier/runtime-dom`.
- `scripts/verify-packages.ts` (placeholder) will enforce dependency-graph rules, package exports,
  and packed tarball contents; keep `npm audit` at zero vulnerabilities.

## Current state

Today's suite verifies scaffolding only: placeholder exports throw their documented errors, type
tests check the public types (`Component`, `JSX.IntrinsicElements`, reactivity, content, data, and
`.trs` SFC types), and planned behaviour lives in `it.todo` entries. Real behaviour coverage begins
with Phase 1 (`@tarsier/reactivity`, `@tarsier/core`, `@tarsier/runtime-dom`).
