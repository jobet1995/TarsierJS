# @tarsier/pwa

> Web app manifest, service worker generation, and offline support for Tarsier.js applications.

**Status:** scaffolding only (Phase 6 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `manifest/` — `defineManifest` and Web App Manifest types
- `service-worker/` — `generateServiceWorker` and precache/runtime-caching options
- `register/` — `registerServiceWorker` (browser registration)

```ts
import { defineManifest, generateServiceWorker, registerServiceWorker } from '@tarsier/pwa';

// Planned usage — every function currently throws "not implemented".
const manifest = defineManifest({
  name: 'Tarsier.js',
  shortName: 'Tarsier',
  startUrl: '/',
  display: 'standalone',
  icons: [{ src: '/logo.svg', sizes: 'any', type: 'image/svg+xml' }],
});

const workerSource = await generateServiceWorker({ offlineUrl: '/offline' });
await registerServiceWorker({ scriptUrl: '/sw.js' });
```

## Existing exports

| Export                  | Kind     | Current state        |
| ----------------------- | -------- | -------------------- |
| `defineManifest`        | function | Placeholder (throws) |
| `generateServiceWorker` | function | Placeholder (throws) |
| `registerServiceWorker` | function | Placeholder (throws) |

## Design notes

- Service worker generation runs at **build time** (CLI/Vite integration); registration is a browser
  helper that must no-op during SSR and unsupported browsers.
- Precaching, versioned caches, runtime caching rules (`cache-first`, `network-first`,
  `stale-while-revalidate`), and offline navigation fallbacks are planned.
- This is a browser-facing package (`DOM` library for registration types); manifest and service
  worker generation do not rely on browser globals.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
