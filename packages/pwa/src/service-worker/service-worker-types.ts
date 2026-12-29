// Public types for service worker generation.

/** Runtime caching strategies for the generated service worker. */
export type CachingStrategy = 'cache-first' | 'network-first' | 'stale-while-revalidate';

/** One runtime caching rule. */
export interface RuntimeCachingRule {
  /** URL pattern matched by the rule (for example `"/api/"`). */
  readonly pattern: string;
  readonly strategy: CachingStrategy;
  readonly maxAgeSeconds?: number;
}

/** Options for `generateServiceWorker`. */
export interface ServiceWorkerOptions {
  /** File patterns precached at install (for example `["**\/*.{js,css,html}"]`). */
  readonly globPatterns?: readonly string[];
  /** Offline fallback page URL. */
  readonly offlineUrl?: string;
  /** Navigation fallback for SPA routes. */
  readonly navigateFallback?: string;
  readonly runtimeCaching?: readonly RuntimeCachingRule[];
}
