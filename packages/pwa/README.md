# @jobet1995/pwa

> Web App Manifest validation, service worker generation, and browser registration for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                  | Description                                                                  |
| ----------------------- | ---------------------------------------------------------------------------- |
| `defineManifest`        | Validates and normalizes a Web App Manifest descriptor                       |
| `generateServiceWorker` | Generates deterministic service worker source with precaching and strategies |
| `registerServiceWorker` | Registers the worker in browsers (SSR-safe no-op) and returns a disposer     |

Types: `WebManifest`, `ManifestIcon`, `ManifestDisplay`, `ServiceWorkerOptions`, `CachingStrategy`,
`RuntimeCachingRule`, `RegisterServiceWorkerOptions`.

## Usage

```ts
import { defineManifest, generateServiceWorker, registerServiceWorker } from '@jobet1995/pwa';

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

## Behaviour

- **`defineManifest`:** requires non-empty `name`, `shortName`/`short_name`,
  `startUrl`/`start_url`, `display` (`fullscreen`, `standalone`, `minimal-ui`, `browser`), and a
  non-empty `icons` array where each icon has `src` and valid `sizes` (`"any"` or
  `<width>x<height>` entries). Optional `description`, `backgroundColor`/`background_color`, and
  `themeColor`/`theme_color` are trimmed. Input is never mutated.
- **`generateServiceWorker`:** returns source code for a service worker that versions caches with a
  hash of the normalized options, precaches `/` plus static `globPatterns`, literal patterns,
  `navigateFallback`, and `offlineUrl`, removes stale caches on activation, handles navigation
  offline fallbacks, and applies runtime caching rules (`cache-first`, `network-first`,
  `stale-while-revalidate`, optional `maxAgeSeconds`). It is deterministic — write the returned
  string to your `sw.js` at build time or serve it from a dev endpoint.
- **`registerServiceWorker`:** returns `Promise<() => void>`. In browsers with Service Worker
  support it registers `scriptUrl` (default `/sw.js`) at `scope` (default `/`), dispatches a
  `tarsier:sw-update` window event when a new worker installs while controlled, and returns an
  idempotent disposer that removes listeners and unregisters. During SSR or without support it
  resolves to a no-op disposer.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies.
