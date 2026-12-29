// Platform-neutral HTTP types shared by the server runtime, REST router, and
// GraphQL endpoint handler. Host frameworks adapt their request/response
// objects to these shapes; nothing here depends on Node or DOM globals.

/** HTTP methods supported by API routes. */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

/** Immutable header map (HTTP header names are case-insensitive). */
export type HeaderMap = Readonly<Record<string, string>>;

/** Normalized request passed to API handlers. */
export interface ApiRequest {
  readonly method: HttpMethod;
  /** Request path without the query string (for example `"/api/posts/hello"`). */
  readonly path: string;
  /** Parsed query parameters. */
  readonly query: Readonly<Record<string, string>>;
  readonly headers: HeaderMap;
  /** Parsed request body, or `undefined` when there is none. */
  readonly body: unknown;
}

/** Normalized response returned by API handlers. */
export interface ApiResponse {
  readonly status: number;
  readonly headers: HeaderMap;
  /** Response payload; serialised by the server runtime once implemented. */
  readonly body: unknown;
}

/** Terminal request handler. */
export type ApiHandler = (request: ApiRequest) => ApiResponse | Promise<ApiResponse>;
