---
title: Capability map
---

# Capability map

The complete Tarsier.js feature inventory, organised by layer. Every package is part of the official
framework; most are optional, so an application only ships what it uses. Everything below is
currently a **placeholder** (`0.0.0`) whose runtime exports throw "not implemented" errors.

## Coverage at a glance

| Layer                  | Packages                                                            | Phases |
| ---------------------- | ------------------------------------------------------------------- | ------ |
| Foundation             | reactivity, core, runtime-dom                                       | 1      |
| Compilation            | compiler (JSX, TypeScript, `.trs`, Vite plugin)                     | 2      |
| Developer experience   | router, testing, devtools, cli                                      | 3      |
| Server, content & data | server-renderer, content (Markdown + search), data (REST + GraphQL) | 4      |
| Application features   | forms, i18n, head, server, auth, store, realtime, config            | 5      |
| Ecosystem & platform   | ui, motion, image, pwa, adapters, language-server                   | 6      |

## Foundation (Phase 1)

| Package                | Capability                                                                           | Key planned exports                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `@tarsier/reactivity`  | Signals, effects, memos, ownership, cleanup, batching, dependency tracking           | `createSignal`, `createEffect`, `createMemo`, `createRoot`, `batch`, `untrack`, `onCleanup`                     |
| `@tarsier/core`        | Public APIs, JSX runtime, components, context, lifecycle, renderer adapter boundary  | `createApp`, `createContext`, `useContext`, `onMount`, `jsx`, `jsxs`, `jsxDEV`, `Fragment`                      |
| `@tarsier/runtime-dom` | Direct DOM renderer, elements, attributes, events, directives, fine-grained bindings | `createRenderer`, `mount`, `unmount`, `insert`, `createElement`, `setAttribute`, `setStyle`, `addEventListener` |

## Compilation (Phase 2)

| Package             | Capability                                                                                                             | Key planned exports                                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `@tarsier/compiler` | TypeScript compiler API parsing, JSX/TS transforms, static/dynamic analysis, codegen, `.trs` SFC pipeline, Vite plugin | `parseSourceFile`, `parseSfc`, `compileSfc`, `transformJsx`, `transformTypeScript`, `generateCode`, `tarsierCompilerPlugin` |

## Developer experience (Phase 3)

| Package             | Capability                                                                 | Key planned exports                                                                                      |
| ------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `@tarsier/router`   | Client-side routing, matching, history, guards, `Link`, `RouterView`       | `createRouter`, `defineRoutes`, `matchRoute`, `navigate`, `runGuards`, `Link`, `RouterView`              |
| `@tarsier/testing`  | Test render helper, cleanup, queries, events, Vitest matchers              | `render`, `cleanup`, `screen`, `fireEvent`, `click`, `TarsierMatchers`                                   |
| `@tarsier/devtools` | Inspector, component tree, signal inspector, timeline, performance, bridge | `createInspector`, `getComponentTree`, `createSignalInspector`, `createTimeline`, `createDevtoolsBridge` |
| `@tarsier/cli`      | Project scaffolding and dev/build/check commands                           | `runCli`, `createCommand`, `devCommand`, `buildCommand`, `generateCommand`                               |

## Server, content & data (Phase 4)

| Package                    | Capability                                                                                         | Key planned exports                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@tarsier/server-renderer` | Platform-neutral string/stream SSR, HTML escaping, state serialisation, hydration                  | `renderToString`, `renderToStream`, `escapeHtml`, `serializeState`, `hydrate`                                 |
| `@tarsier/content`         | CMS-like Markdown collections (`.trm`), frontmatter, typed queries, Markdown compile, search index | `defineCollection`, `parseFrontmatter`, `compileMarkdown`, `loadContent`, `getCollection`, `buildSearchIndex` |
| `@tarsier/data`            | Typed REST and GraphQL clients with shared request cache                                           | `createRestClient`, `createGraphQLClient`, `createRequestCache`                                               |

## Application features (Phase 5)

| Package             | Capability                                                                 | Key planned exports                                                             |
| ------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `@tarsier/forms`    | Typed form state, field tracking, sync/async validation, submission        | `createForm`, `required`, `minLength`, `maxLength`, `pattern`, `email`          |
| `@tarsier/i18n`     | Reactive locales, message catalogs, fallback lookup, interpolation         | `createI18n`, `formatMessage`                                                   |
| `@tarsier/head`     | SSR-ready document head and SEO metadata descriptors                       | `createHead`, `renderHead`                                                      |
| `@tarsier/server`   | Platform-neutral server, REST routes, GraphQL endpoint handler, middleware | `createServer`, `createRestRouter`, `createGraphQLHandler`, `composeMiddleware` |
| `@tarsier/auth`     | Sessions, password hashing, OAuth providers                                | `createAuth`, `defineOAuthProvider`                                             |
| `@tarsier/store`    | Named reactive global stores                                               | `createStore`                                                                   |
| `@tarsier/realtime` | Reactive WebSocket and Server-Sent Events clients                          | `createRealtimeClient`, `createEventStream`                                     |
| `@tarsier/config`   | Typed, validated environment configuration with public/private boundaries  | `defineConfig`                                                                  |

## Ecosystem & platform modules (Phase 6)

| Package                               | Capability                                                                                                                                                                                                                                                                                               | Key planned exports                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `@tarsier/ui`                         | Headless, unstyled accessible primitives (`Dialog`, `Menu`, `Tabs`, `Tooltip`, `Switch`)                                                                                                                                                                                                                 | `Dialog`, `Menu`, `Tabs`, `Tooltip`, `Switch`                                            |
| `@tarsier/motion`                     | CSS-driven `Presence` / transitions with reduced-motion support                                                                                                                                                                                                                                          | `Presence`                                                                               |
| `@tarsier/image`                      | Responsive `Image` component and build-time AVIF/WebP optimization                                                                                                                                                                                                                                       | `Image`, `optimizeImage`                                                                 |
| `@tarsier/pwa`                        | Web app manifest, service worker generation, browser registration                                                                                                                                                                                                                                        | `defineManifest`, `generateServiceWorker`, `registerServiceWorker`                       |
| `@tarsier/adapters`                   | Host adapters for Node HTTP and Fetch API runtimes                                                                                                                                                                                                                                                       | `@tarsier/adapters/node` → `toNodeHandler`; `@tarsier/adapters/fetch` → `toFetchHandler` |
| `@tarsier/language-server`            | Editor tooling foundation for `.trs` and Tarsier.js projects (LSP transport later)                                                                                                                                                                                                                       | `createLanguageServer`                                                                   |
| `editors/vscode` (not an npm package) | Declarative VS Code extension: languages + Tarsier file icons for `.trs`, `.trx`, `.trm`, `.trc`; "Tarsier Icons" theme; own grammars (`source.tarsier`, `source.trx`, `source.trm`, `source.trc`) embedding TS/TSX, CSS, Markdown, YAML; `tarsier.injection` for TS/TSX imports; language configuration | `contributes.languages[].icon`, `contributes.iconThemes`, `contributes.grammars`         |

## Deliberately not bundled

These stay external by design, wired in through explicit interfaces so the framework stays small
and unopinionated:

- **Database drivers / ORM** — implement storage interfaces (for example `SessionStore` in
  `@tarsier/auth`) or call your database from `@tarsier/server` handlers.
- **GraphQL implementation** — `GraphQLHandlerOptions.schema` is typed `unknown` until you provide
  the schema from your preferred GraphQL library.
- **Email / payments / analytics / search engines** — call from server handlers via services.
- **Visual design system** — `@tarsier/ui` supplies behavior and accessibility only; styling lives
  in your CSS or `.trs` `@style` sections.
- **Route generation from the file system** — routes and content collections are declared explicitly
  in code.
