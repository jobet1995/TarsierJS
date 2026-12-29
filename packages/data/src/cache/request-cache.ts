// Request cache placeholder shared by the REST and GraphQL clients.
// TODO(Phase 4): implement request deduplication and short-lived response
// caching so server rendering and hydration can reuse the same data.

/** Options for `createRequestCache`. */
export interface RequestCacheOptions {
  /** Time-to-live for cached responses in milliseconds. */
  readonly ttlMs?: number;
}

/** Minimal key/value cache used to deduplicate and reuse responses. */
export interface RequestCache {
  /** Returns the cached value for `key`, or `undefined` when absent or expired. */
  get<TValue = unknown>(key: string): TValue | undefined;
  /** Stores `value` under `key`. */
  set<TValue = unknown>(key: string, value: TValue): void;
  /** Removes the cached value for `key`. */
  delete(key: string): void;
  /** Removes every cached value. */
  clear(): void;
}

/**
 * Creates a request cache for REST and GraphQL clients.
 *
 * @throws Error until the Phase 4 data layer is implemented.
 */
export function createRequestCache(options?: RequestCacheOptions): RequestCache {
  void options;
  throw new Error('@tarsier/data: createRequestCache() is not implemented yet.');
}
