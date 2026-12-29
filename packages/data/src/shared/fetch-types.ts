// Minimal platform-neutral fetch contracts used by the data clients.
// The package intentionally does not depend on DOM or Node type libraries.

/** Subset of a Fetch `Headers` object used for content-type inspection. */
export interface FetchResponseHeaders {
  get(name: string): string | null;
}

/** Subset of a Fetch `Response` consumed by the clients. */
export interface FetchResponse {
  readonly ok?: boolean;
  readonly status?: number;
  readonly statusText?: string;
  readonly headers?: FetchResponseHeaders;
  json?(): Promise<unknown>;
  text?(): Promise<string>;
}

/** Request init passed to the resolved fetch implementation. */
export interface FetchRequestInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

/** Injectable fetch-compatible function. */
export type FetchLike = (input: string, init?: FetchRequestInit) => Promise<FetchResponse>;
