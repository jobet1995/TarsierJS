---
title: PWA API
---

# `@tarsierjs/pwa` API

Web App Manifest validation, service worker generation, and browser registration.

## Exports

| Export                  | Kind     | Description                                                              |
| ----------------------- | -------- | ------------------------------------------------------------------------ |
| `defineManifest`        | function | Validates and normalizes a Web App Manifest descriptor                   |
| `generateServiceWorker` | function | Generates deterministic service worker source code                       |
| `registerServiceWorker` | function | Registers the worker in browsers (SSR-safe no-op) and returns a disposer |

## Types

- `WebManifest` — `{ name, shortName, description?, startUrl, display, backgroundColor?,
themeColor?, icons }`.
- `ManifestIcon` — `{ src, sizes, type?, purpose? }` where `purpose` is
  `'any' | 'maskable' | 'monochrome'`.
- `ManifestDisplay` — `'fullscreen' | 'standalone' | 'minimal-ui' | 'browser'`.
- `ServiceWorkerOptions` — `{ globPatterns?, offlineUrl?, navigateFallback?, runtimeCaching? }`.
- `CachingStrategy` — `'cache-first' | 'network-first' | 'stale-while-revalidate'`.
- `RuntimeCachingRule` — `{ pattern, strategy, maxAgeSeconds? }`.
- `RegisterServiceWorkerOptions` — `{ scriptUrl? = '/sw.js', scope? = '/' }`.

## Usage

```ts
import { defineManifest, generateServiceWorker, registerServiceWorker } from '@tarsierjs/pwa';

const manifest = defineManifest({
  name: 'Tarsier App',
  shortName: 'Tarsier',
  startUrl: '/',
  display: 'standalone',
  themeColor: '#0f172a',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
});

const workerSource = await generateServiceWorker({
  globPatterns: ['**/*.{js,css,html}'],
  navigateFallback: '/index.html',
  offlineUrl: '/offline.html',
  runtimeCaching: [
    { pattern: '/api/', strategy: 'network-first', maxAgeSeconds: 300 },
    { pattern: '/images/', strategy: 'stale-while-revalidate' },
  ],
});

const unregister = await registerServiceWorker({ scriptUrl: '/sw.js', scope: '/' });
```

## Semantics

### `defineManifest`

Requires non-empty `name`, `shortName` (accepts `short_name`), `startUrl` (`start_url`), valid
`display`, and a non-empty `icons` array. Icon entries require `src` and valid `sizes` (`"any"` or
one or more `<width>x<height>` positive integers, space-separated). Optional `description`,
`backgroundColor` (`background_color`), and `themeColor` (`theme_color`) are trimmed. Input is never
mutated; a normalized copy is returned.

### `generateServiceWorker`

Returns deterministic service worker JavaScript. Options:

- `globPatterns` default to `['**/*.{js,css,html}']`; literal patterns (without glob characters),
  `/`, `navigateFallback`, and `offlineUrl` are added to the precache list.
- `runtimeCaching` rules are matched in order by path substring/glob or regex (`^`/`$`); strategies
  are `cache-first`, `network-first` (falls back to cache on failure), and `stale-while-revalidate`
  (returns cached response and revalidates in the background). Optional `maxAgeSeconds` uses the
  cached response `date` header to expire entries.
- The generated worker versions caches with a hash of normalized options, precaches on install and
  calls `skipWaiting()`, deletes old caches and `clients.claim()` on activate, handles navigation
  requests with network-first → navigation fallback → offline URL → 503 `Offline`, and serves other
  GET requests with runtime rules falling back to precache.

### `registerServiceWorker`

- Returns `Promise<() => void>`. In browsers with `navigator.serviceWorker`, registers `scriptUrl`
  (default `/sw.js`) with `scope` (default `/`). During SSR or without Service Worker support it
  resolves to a no-op disposer instead of throwing.
- Listens for `updatefound`; when a new worker installs while controlled, dispatches a
  `tarsier:sw-update` `CustomEvent` on `window`.
- Registration failures reject with a `@tarsierjs/pwa` error containing the script URL. The returned
  disposer removes listeners and unregisters the worker; it is idempotent.

## See also

- [Ecosystem modules](/advanced/ecosystem)
