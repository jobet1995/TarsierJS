---
title: Ecosystem modules
---

# Ecosystem modules

Optional first-party modules complete the framework beyond the core stack. Every module is a small,
independent ESM package — install only what the application uses. All modules are implemented and
covered by tests; packages remain `0.1.0` and are not yet published to npm.

See the [Capability map](/guide/capabilities) for the full inventory of exports and packages.

## Application modules

### `@tarsierjs/auth`

Sessions, password hashing, and OAuth providers. Storage is injected through `SessionStore`, so no
database driver is bundled. `createAuth` manages session login/lookup/logout and expiry, delegates
password hashing to an injected `PasswordHasher` (with a platform-neutral Web Crypto PBKDF2-SHA256
default), and `defineOAuthProvider` builds authorization URLs with state and PKCE S256 parameters
and exchanges codes for tokens using injected or global `fetch`. Cookie/CSRF helpers can be added as
server middleware wrappers.

### `@tarsierjs/store`

Named reactive global stores built on signals. `createStore({ name, initialState })` returns a
`Store` with `state()`, `setState(patch)`, `reset()`, and `subscribe(listener)`. No action/getter
boilerplate — derived values use `createMemo`; create stores per request during SSR.

### `@tarsierjs/realtime`

Reactive realtime clients backed by `@tarsierjs/reactivity` status accessors:
`createRealtimeClient({ url })` for channel-based WebSocket messaging with reconnects, and
`createEventStream({ url })` for Server-Sent Events (including multi-line data and `Last-Event-ID`).
Both keep platform-neutral types with injectable runtime bindings for tests/SSR.

### `@tarsierjs/config`

Typed environment configuration: `defineConfig({ publicPrefix, parse })` validates raw environment
records and exposes `get()` plus `getPublic()` (only prefixed keys, safe for browser bundles). The
package never reads `process.env` directly and never leaks private keys to the client.

## Ecosystem & platform modules

### `@tarsierjs/ui`

Headless, unstyled, accessible primitives: `Dialog`, `Menu`, `Tabs`, `Tooltip`, and `Switch`. They
ship behavior, ARIA attributes, and keyboard wiring, not visuals — style them with your CSS or
`.trs` `@style`. Built for direct DOM updates through `@tarsierjs/runtime-dom`.

### `@tarsierjs/motion`

`Presence({ when, transition, durationMs })` keeps children mounted until a CSS-driven leave
transition finishes. CSS-first (no JavaScript animation loop by default) and respects
`prefers-reduced-motion` unless disabled.

### `@tarsierjs/image`

`Image` renders responsive, layout-shift-safe images (required `alt`, intrinsic dimensions, lazy by
default, `priority` opt-in). `optimizeImage` plans content-hashed AVIF/WebP/legacy variants at build
time — no runtime image service or CDN required.

### `@tarsierjs/pwa`

`defineManifest` validates and normalizes the Web App Manifest, `generateServiceWorker` creates
precaching/runtime caching source with cache-first, network-first, and stale-while-revalidate rules
plus offline/navigation fallbacks, and `registerServiceWorker` registers it in browsers (SSR-safe
no-op) and returns an unregister/cleanup function.

### `@tarsierjs/adapters`

Host adapters for the platform-neutral `@tarsierjs/server`:

- `@tarsierjs/adapters/node` → `toNodeHandler(server)` for `node:http`
- `@tarsierjs/adapters/fetch` → `toFetchHandler(server)` for Fetch API runtimes (edge, serverless)

The package has no root entry point, so Node code never bundles Fetch-specific parts and vice versa.

### `@tarsierjs/language-server` and the VS Code extension

Editor-tooling facade (`createLanguageServer`) for `.trs`, `.trx`, `.trm`, and `.trc` files and
Tarsier.js projects: diagnostics from `@tarsierjs/compiler`, completions, go-to-definition, and
document symbols. An LSP transport and the LSP client are still planned.

The declarative VS Code extension in `editors/vscode` registers all four Tarsier file types — `.trs`
(`tarsier`), `.trx` (`tarsier-tsx`), `.trm` (`tarsier-markdown`), and `.trc` (`tarsier-config`) —
and gives each its **own Tarsier family logo as its file icon** via `contributes.languages[].icon`
(`.trs` amber `<>`, `.trx` sky-blue `{}`, `.trm` mint `#`, `.trc` violet sliders), plus a
**Tarsier Icons** file icon theme mapping each extension to its own logo for themes that don't fall
back to language icons. Each type has its own grammar: `source.tarsier` (`.trs` layout and `@style`
directive; embeds TSX + CSS), `source.trx` (Tarsier modules; embeds TSX), `source.trm` (Tarsier
Markdown: YAML frontmatter + Markdown), and `source.trc` (Tarsier config; embeds TS). Import and
re-export specifiers get Tarsier scopes from `tarsier.injection` and `tarsier.export-injection`,
which are injected into `source.ts`, `source.tsx`, `source.tarsier`, `source.trx`, and
`source.trc` — so plain TypeScript/TSX files keep their built-in syntax. The extension itself
contains no runtime code (no LSP client yet) — see `editors/vscode/README.md` for install steps.

## API references

- [`@tarsierjs/auth` API](/api/auth) · [`@tarsierjs/store` API](/api/store) ·
  [`@tarsierjs/realtime` API](/api/realtime) · [`@tarsierjs/config` API](/api/config)
- [`@tarsierjs/ui` API](/api/ui) · [`@tarsierjs/motion` API](/api/motion) ·
  [`@tarsierjs/image` API](/api/image) · [`@tarsierjs/pwa` API](/api/pwa)
- [`@tarsierjs/adapters` API](/api/adapters) · [`@tarsierjs/language-server` API](/api/language-server)

Related tooling: [`@tarsierjs/testing` API](/api/testing) ·
[`@tarsierjs/devtools` API](/api/devtools) · [`@tarsierjs/cli` API](/api/cli) ·
[`@tarsierjs/server-renderer` API](/api/server-renderer) · [`@tarsierjs/runtime-dom` API](/api/runtime-dom)

## Content search (inside `@tarsierjs/content`)

`await buildSearchIndex(content, options)` builds a deterministic full-text index over loaded
Markdown entries (title, headings, tags, body) with `search(query, limit)` returning ranked
`SearchResult`s and excerpts; `restoreSearchIndex()` restores a serialized index synchronously. It
can run at build time and be queried in the browser. See [Content & CMS](/advanced/content).
