// Public types for the platform-neutral Tarsier.js server.
import type { ApiHandler, ApiRequest, ApiResponse } from '../http/http-types.js';
import type { GraphQLHandler } from '../graphql/graphql-types.js';
import type { Middleware } from '../middleware/compose-middleware.js';
import type { RestRouter } from '../rest/rest-types.js';

/** Options for `createServer`. */
export interface ServerOptions {
  /** REST routers matched in order before GraphQL and fallback handlers. */
  readonly rest?: readonly RestRouter[];
  /** GraphQL endpoint handlers. */
  readonly graphql?: readonly GraphQLHandler[];
  /** Middleware applied around the matched handler, in order. */
  readonly middleware?: readonly Middleware[];
  /** Fallback handler (for example SSR page rendering) when nothing else matches. */
  readonly fallback?: ApiHandler;
}

/**
 * Platform-neutral application server. Host runtimes (Node, serverless, edge)
 * will adapt their native request/response objects to `handle()`.
 */
export interface TarsierServer {
  /** Routes a normalized request through middleware and handlers. */
  handle(request: ApiRequest): Promise<ApiResponse>;
}
