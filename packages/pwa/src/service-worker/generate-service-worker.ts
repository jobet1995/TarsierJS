// Service worker generator placeholder.
// TODO(Phase 6): generate a versioned service worker that precaches build
// assets, applies runtime caching rules, cleans old caches on activate, and
// supports offline/navigation fallbacks.
import type { ServiceWorkerOptions } from './service-worker-types.js';

/**
 * Generates service worker source code for the given options.
 *
 * @throws Error until the Phase 6 PWA layer is implemented.
 */
export function generateServiceWorker(options?: ServiceWorkerOptions): Promise<string> {
  void options;
  throw new Error('@tarsier/pwa: generateServiceWorker() is not implemented yet.');
}
