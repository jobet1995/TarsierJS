---
title: Ecosystem modules
---

# Ecosystem modules

Optional first-party modules complete the framework beyond the core stack. Every module is a small,
independent ESM package — install only what the application uses. All of them are **Phase 5–6
placeholders** today: every runtime export throws "not implemented".

See the [Capability map](/guide/capabilities) for the full inventory of exports and phases.

## Application modules (Phase 5)

### `@tarsier/auth`

Sessions, password hashing, and OAuth providers. Storage is injected through `SessionStore`, so no
database driver is bundled. Planned exports: `createAuth`, `defineOAuthProvider`, plus `Session`,
`SessionStore`, `PasswordHasher`, `OAuthProvider` types. Platform-neutral; cookie/CSRF helpers will
integrate with `@tarsier/server` middleware.

### `@tarsier/store`

Named reactive global stores built on signals. `createStore({ name, initialState })` returns a
`Store` with `state()`, `setState(patch)`, `reset()`, and `subscribe(listener)`. No action/getter
boilerplate — derived values use `createMemo`; create stores per request during SSR.

### `@tarsier/realtime`

Reactive realtime clients backed by `@tarsier/reactivity` status accessors:
`createRealtimeClient({ url })` for channel-based WebSocket messaging with reconnects, and
`createEventStream({ url })` for Server-Sent Events. Platform-neutral types; runtime bindings are
resolved once implemented.

### `@tarsier/config`

Typed environment configuration: `defineConfig({ publicPrefix, parse })` validates raw environment
records and exposes `get()` plus `getPublic()` (only prefixed keys, safe for browser bundles). The
package never reads `process.env` directly and never leaks private keys to the client.

## Ecosystem & platform modules (Phase 6)

### `@tarsier/ui`

Headless, unstyled, accessible primitives: `Dialog`, `Menu`, `Tabs`, `Tooltip`, and `Switch`. They
ship behavior and ARIA/keyboard wiring, not visuals — style them with your CSS or `.trs` `@style`.
Built for direct DOM updates through `@tarsier/runtime-dom`.

### `@tarsier/motion`

`Presence({ when, transition, durationMs })` keeps children mounted until a CSS-driven leave
transition finishes. CSS-first (no JavaScript animation loop by default) and respects
`prefers-reduced-motion` unless disabled.

### `@tarsier/image`

`Image` renders responsive, layout-shift-safe images (required `alt`, intrinsic dimensions, lazy by
default, `priority` opt-in). `optimizeImage` generates content-hashed AVIF/WebP/legacy variants at
build time — no runtime image service or CDN required.

### `@tarsier/pwa`

`defineManifest` for the Web App Manifest, `generateServiceWorker` for precaching/runtime caching
at build time, and `registerServiceWorker` for browser registration (SSR-safe no-op). Offline and
navigation fallbacks are configurable.

### `@tarsier/adapters`

Host adapters for the platform-neutral `@tarsier/server`:

- `@tarsier/adapters/node` → `toNodeHandler(server)` for `node:http`
- `@tarsier/adapters/fetch` → `toFetchHandler(server)` for Fetch API runtimes (edge, serverless)

The package has no root entry point, so Node code never bundles Fetch-specific parts and vice versa.

### `@tarsier/language-server`

Editor-tooling facade (`createLanguageServer`) for `.trs` files and Tarsier.js projects: diagnostics
from `@tarsier/compiler`, completions, go-to-definition, and document symbols. An LSP transport and
a separate VS Code extension will wrap this facade once the format is stable.

## Content search (inside `@tarsier/content`)

`buildSearchIndex(content, options)` builds a deterministic full-text index over loaded Markdown
entries (title, headings, tags, body) with `search(query, limit)` returning ranked
`SearchResult`s and excerpts. It is designed to run at build time and be queried in the browser.
See [Content & CMS](/advanced/content).
