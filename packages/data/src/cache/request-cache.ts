// Request cache shared by the REST and GraphQL clients.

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
  /**
   * Returns the cached value for `key` or invokes `loader` once, deduplicating
   * concurrent requests for the same key.
   */
  request<TValue = unknown>(key: string, loader: () => Promise<TValue> | TValue): Promise<TValue>;
}

interface CacheEntry {
  readonly value: unknown;
  readonly expiresAt: number;
}

/**
 * Creates a request cache for REST and GraphQL clients.
 *
 * Entries expire after `ttlMs` milliseconds (measured with `Date.now()`).
 * Without `ttlMs`, entries stay cached until deleted or cleared.
 */
export function createRequestCache(options?: RequestCacheOptions): RequestCache {
  const ttlMs = options?.ttlMs ?? Number.POSITIVE_INFINITY;
  if (typeof ttlMs !== 'number' || Number.isNaN(ttlMs) || ttlMs < 0) {
    throw new RangeError('@tarsier/data: request cache ttlMs must be a non-negative number.');
  }

  const entries = new Map<string, CacheEntry>();
  const inflight = new Map<string, Promise<unknown>>();

  const isExpired = (entry: CacheEntry): boolean =>
    entry.expiresAt !== Number.POSITIVE_INFINITY && Date.now() >= entry.expiresAt;

  function get<TValue = unknown>(key: string): TValue | undefined {
    const entry = entries.get(key);
    if (entry === undefined) return undefined;
    if (isExpired(entry)) {
      entries.delete(key);
      return undefined;
    }
    return entry.value as TValue;
  }

  function set<TValue = unknown>(key: string, value: TValue): void {
    const expiresAt =
      ttlMs === Number.POSITIVE_INFINITY ? Number.POSITIVE_INFINITY : Date.now() + ttlMs;
    entries.set(key, { value, expiresAt });
  }

  function deleteKey(key: string): void {
    entries.delete(key);
    inflight.delete(key);
  }

  function clear(): void {
    entries.clear();
    inflight.clear();
  }

  function request<TValue = unknown>(
    key: string,
    loader: () => Promise<TValue> | TValue,
  ): Promise<TValue> {
    const cached = get<TValue>(key);
    if (cached !== undefined) return Promise.resolve(cached);

    const existing = inflight.get(key);
    if (existing !== undefined) return existing as Promise<TValue>;

    let loaderResult: Promise<TValue> | TValue;
    try {
      loaderResult = loader();
    } catch (error) {
      return Promise.reject(error);
    }

    const promise: Promise<TValue> = Promise.resolve(loaderResult).then(
      (value) => {
        if (inflight.get(key) === promise) {
          inflight.delete(key);
          set(key, value);
        }
        return value;
      },
      (error: unknown) => {
        if (inflight.get(key) === promise) inflight.delete(key);
        throw error;
      },
    );

    inflight.set(key, promise as Promise<unknown>);
    return promise;
  }

  return { get, set, delete: deleteKey, clear, request };
}
