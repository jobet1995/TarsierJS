// Public types for the REST client.
import type { RequestCache } from '../cache/request-cache.js';
import type { FetchLike } from '../shared/fetch-types.js';

/** Supported HTTP methods. */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

/** Scalar values accepted in a query string. */
export type QueryValue = string | number | boolean | null | undefined;

/** Query parameters appended to a request URL. */
export type QueryParams = Readonly<Record<string, QueryValue | readonly QueryValue[]>>;

/** Options for `createRestClient`. */
export interface RestClientOptions {
  /** Base URL prepended to every request path. */
  readonly baseUrl: string;
  /** Default headers merged into every request. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Fetch implementation; defaults to `globalThis.fetch` when available. */
  readonly fetch?: FetchLike;
  /** Optional shared request cache used for GET requests. */
  readonly cache?: RequestCache;
}

/** Per-request options for a REST call. */
export interface RestRequestOptions {
  /** HTTP method. Defaults to `"GET"`. */
  readonly method?: HttpMethod;
  /** Headers merged over the client defaults. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Query parameters appended to the URL. */
  readonly query?: QueryParams;
  /** Request body; serialised by the client once implemented. */
  readonly body?: unknown;
}

/** Options shared by the convenience methods (`get`, `post`, ...). */
export type RestMethodOptions = Omit<RestRequestOptions, 'method' | 'body'>;

/** Typed REST client. */
export interface RestClient {
  /** Performs a request and parses the response as `TResult`. */
  request<TResult = unknown>(path: string, options?: RestRequestOptions): Promise<TResult>;
  /** Performs a `GET` request. */
  get<TResult = unknown>(path: string, options?: RestMethodOptions): Promise<TResult>;
  /** Performs a `POST` request. */
  post<TResult = unknown>(
    path: string,
    body?: unknown,
    options?: RestMethodOptions,
  ): Promise<TResult>;
  /** Performs a `PUT` request. */
  put<TResult = unknown>(
    path: string,
    body?: unknown,
    options?: RestMethodOptions,
  ): Promise<TResult>;
  /** Performs a `PATCH` request. */
  patch<TResult = unknown>(
    path: string,
    body?: unknown,
    options?: RestMethodOptions,
  ): Promise<TResult>;
  /** Performs a `DELETE` request. */
  delete<TResult = unknown>(path: string, options?: RestMethodOptions): Promise<TResult>;
}
