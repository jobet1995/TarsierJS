// Public types for the REST router.
import type { ApiRequest, ApiResponse, HttpMethod } from '../http/http-types.js';

/** Values captured from dynamic segments of a route path. */
export type RouteParams = Readonly<Record<string, string>>;

/** Per-request context passed to a REST route handler. */
export interface RouteContext {
  readonly params: RouteParams;
}

/** Handles a matched REST route. */
export type RouteHandler = (
  request: ApiRequest,
  context: RouteContext,
) => ApiResponse | Promise<ApiResponse>;

/** A single REST endpoint (for example `GET /api/posts/:slug`). */
export interface RestRoute {
  readonly method: HttpMethod;
  readonly path: string;
  readonly handler: RouteHandler;
}

/** Matches incoming requests against REST routes. */
export interface RestRouter {
  readonly routes: readonly RestRoute[];
  /** Returns the handler's response, or `null` when no route matches. */
  handle(request: ApiRequest): Promise<ApiResponse | null>;
}
