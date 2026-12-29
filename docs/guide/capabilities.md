---
title: Capability map
---

# Capability map

The complete Tarsier.js feature inventory, organised by layer. Every package is part of the official
framework; most are optional, so an application only ships what it uses. All packages are
implemented and covered by tests; they remain version `0.1.0` and are not yet published to npm.

## Coverage at a glance

| Layer                  | Packages                                                            |
| ---------------------- | ------------------------------------------------------------------- |
| Foundation             | reactivity, core, runtime-dom                                       |
| Compilation            | compiler (JSX, TypeScript, `.trs`, Vite plugin)                     |
| Developer experience   | router, testing, devtools, cli                                      |
| Server, content & data | server-renderer, content (Markdown + search), data (REST + GraphQL) |
| Application features   | forms, i18n, head, server, auth, store, realtime, config            |
| Ecosystem & platform   | ui, motion, image, pwa, adapters, language-server                   |

## Foundation

| Package                  | Capability                                                                           | Key exports                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tarsierjs/reactivity`  | Signals, effects, memos, ownership, cleanup, batching, dependency tracking           | `createSignal`, `createEffect`, `createMemo`, `createRoot`, `runWithOwner`, `batch`, `untrack`, `onCleanup`                                                                              |
| `@tarsierjs/core`        | Public APIs, JSX runtime, components, context, lifecycle, renderer adapter boundary  | `createApp`, `createContext`, `useContext`, `onMount`, `onCleanup`, `jsx`, `jsxs`, `jsxDEV`, `Fragment`                                                                                  |
| `@tarsierjs/runtime-dom` | Direct DOM renderer, elements, attributes, events, directives, fine-grained bindings | `createRenderer`, `mount`, `unmount`, `insert`, `createElement`, `setAttribute`, `setStyle`, `addEventListener`, `createDynamicChild`, `createDynamicAttribute`, `applyShow`, `applyRef` |

## Compilation

| Package               | Capability                                                                                                             | Key exports                                                                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tarsierjs/compiler` | TypeScript compiler API parsing, JSX/TS transforms, static/dynamic analysis, codegen, `.trs` SFC pipeline, Vite plugin | `parseSourceFile`, `parseSfc`, `compileSfc`, `transformJsx`, `transformTypeScript`, `analyzeStaticJsx`, `generateCode`, `tarsierCompilerPlugin` |

## Developer experience

| Package               | Capability                                                                 | Key exports                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `@tarsierjs/router`   | Client-side routing, matching, history, guards, `Link`, `RouterView`       | `createRouter`, `defineRoutes`, `matchRoute`, `navigate`, `runGuards`, `Link`, `RouterView`                                  |
| `@tarsierjs/testing`  | Test render helper, cleanup, queries, events, Vitest matcher types         | `render`, `cleanup`, `screen`, `fireEvent`, `click`, `TarsierMatchers`                                                       |
| `@tarsierjs/devtools` | Inspector, component tree, signal inspector, timeline, performance, bridge | `createInspector`, `getComponentTree`, `createSignalInspector`, `createTimeline`, `createDevtoolsBridge`                     |
| `@tarsierjs/cli`      | Project start/scaffold and dev/build/preview/check/generate commands       | `runCli`, `startCommand`, `createCommand`, `devCommand`, `buildCommand`, `previewCommand`, `checkCommand`, `generateCommand` |

## Server, content & data

| Package                      | Capability                                                                                         | Key exports                                                                                                   |
| ---------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@tarsierjs/server-renderer` | Platform-neutral string/stream SSR, HTML escaping, state serialisation, hydration                  | `renderToString`, `renderToStream`, `escapeHtml`, `serializeState`, `hydrate`                                 |
| `@tarsierjs/content`         | CMS-like Markdown collections (`.trm`), frontmatter, typed queries, Markdown compile, search index | `defineCollection`, `parseFrontmatter`, `compileMarkdown`, `loadContent`, `getCollection`, `buildSearchIndex` |
| `@tarsierjs/data`            | Typed REST and GraphQL clients with shared request cache                                           | `createRestClient`, `createGraphQLClient`, `createRequestCache`                                               |

## Application features

| Package               | Capability                                                                 | Key exports                                                                     |
| --------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `@tarsierjs/forms`    | Typed form state, field tracking, sync/async validation, submission        | `createForm`, `required`, `minLength`, `maxLength`, `pattern`, `email`          |
| `@tarsierjs/i18n`     | Reactive locales, message catalogs, fallback lookup, interpolation         | `createI18n`, `formatMessage`                                                   |
| `@tarsierjs/head`     | SSR-ready document head and SEO metadata descriptors                       | `createHead`, `renderHead`                                                      |
| `@tarsierjs/server`   | Platform-neutral server, REST routes, GraphQL endpoint handler, middleware | `createServer`, `createRestRouter`, `createGraphQLHandler`, `composeMiddleware` |
| `@tarsierjs/auth`     | Sessions, password hashing, OAuth providers                                | `createAuth`, `defineOAuthProvider`                                             |
| `@tarsierjs/store`    | Named reactive global stores                                               | `createStore`                                                                   |
| `@tarsierjs/realtime` | Reactive WebSocket and Server-Sent Events clients                          | `createRealtimeClient`, `createEventStream`                                     |
| `@tarsierjs/config`   | Typed, validated environment configuration with public/private boundaries  | `defineConfig`                                                                  |

## Ecosystem & platform modules

| Package                               | Capability                                                                                                                                                                                                                                                                                                                                                                                      | Key exports                                                                                  |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `@tarsierjs/ui`                       | Headless, unstyled accessible primitives (`Dialog`, `Menu`, `Tabs`, `Tooltip`, `Switch`)                                                                                                                                                                                                                                                                                                        | `Dialog`, `Menu`, `Tabs`, `Tooltip`, `Switch`                                                |
| `@tarsierjs/motion`                   | CSS-driven `Presence` / transitions with reduced-motion support                                                                                                                                                                                                                                                                                                                                 | `Presence`                                                                                   |
| `@tarsierjs/image`                    | Responsive `Image` component and build-time AVIF/WebP optimization                                                                                                                                                                                                                                                                                                                              | `Image`, `optimizeImage`                                                                     |
| `@tarsierjs/pwa`                      | Web app manifest, service worker generation, browser registration                                                                                                                                                                                                                                                                                                                               | `defineManifest`, `generateServiceWorker`, `registerServiceWorker`                           |
| `@tarsierjs/adapters`                 | Host adapters for Node HTTP and Fetch API runtimes                                                                                                                                                                                                                                                                                                                                              | `@tarsierjs/adapters/node` → `toNodeHandler`; `@tarsierjs/adapters/fetch` → `toFetchHandler` |
| `@tarsierjs/language-server`          | Diagnostics, completions, symbols, and definitions for Tarsier projects (LSP transport later)                                                                                                                                                                                                                                                                                                   | `createLanguageServer`                                                                       |
| `editors/vscode` (not an npm package) | Declarative VS Code extension: languages + per-extension Tarsier logos for `.trs`, `.trx`, `.trm`, `.trc`; "Tarsier Icons" theme; own grammars (`source.tarsier`, `source.trx`, `source.trm`, `source.trc`) embedding TSX, TS, CSS, Markdown, YAML; `tarsier.injection` + `tarsier.export-injection` for import/re-export specifiers across TS/TSX and Tarsier grammars; language configuration | `contributes.languages[].icon`, `contributes.iconThemes`, `contributes.grammars`             |

## Deliberately not bundled

These stay external by design, wired in through explicit interfaces so the framework stays small
and unopinionated:

- **Database drivers / ORM** — implement storage interfaces (for example `SessionStore` in
  `@tarsierjs/auth`) or call your database from `@tarsierjs/server` handlers.
- **GraphQL implementation** — `GraphQLHandlerOptions.schema` accepts a callable executor or an
  object with `execute` from your preferred GraphQL library; no GraphQL runtime is bundled.
- **Email / payments / analytics / search engines** — call from server handlers via services.
- **Visual design system** — `@tarsierjs/ui` supplies behavior and accessibility only; styling lives
  in your CSS or `.trs` `@style` sections.
- **Route generation from the file system** — routes and content collections are declared explicitly
  in code.
- **Published packages** — every `@tarsierjs/*` package is still `0.1.0` and unpublished; see
  [Installation](/guide/installation).
