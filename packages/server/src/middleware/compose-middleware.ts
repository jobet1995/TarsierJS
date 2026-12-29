// Middleware composition placeholder.
// TODO(Phase 5): compose middleware in registration order around a terminal
// handler, propagate errors consistently, and support short-circuit responses.
import type { ApiHandler, ApiRequest, ApiResponse } from '../http/http-types.js';

/** Middleware wraps the next handler in the chain. */
export type Middleware = (
  request: ApiRequest,
  next: () => Promise<ApiResponse>,
) => Promise<ApiResponse>;

/**
 * Composes middleware around a terminal API handler.
 *
 * @throws Error until the Phase 5 server layer is implemented.
 */
export function composeMiddleware(
  middleware: readonly Middleware[],
  handler: ApiHandler,
): ApiHandler {
  void middleware;
  void handler;
  throw new Error('@tarsier/server: composeMiddleware() is not implemented yet.');
}
