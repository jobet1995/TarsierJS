// Middleware composition for the platform-neutral server runtime.
import type { ApiHandler, ApiRequest, ApiResponse } from '../http/http-types.js';

/** Middleware wraps the next handler in the chain. */
export type Middleware = (
  request: ApiRequest,
  next: () => Promise<ApiResponse>,
) => Promise<ApiResponse>;

/**
 * Composes middleware around a terminal API handler.
 *
 * Middleware runs in registration order, with the first entry forming the
 * outermost layer. Middleware can short-circuit by returning a response
 * without calling `next()`. Errors and rejections propagate to the caller.
 */
export function composeMiddleware(
  middleware: readonly Middleware[],
  handler: ApiHandler,
): ApiHandler {
  const stack = [...middleware];

  return (request: ApiRequest): Promise<ApiResponse> => {
    const dispatch = (index: number): Promise<ApiResponse> => {
      const entry = stack[index];
      if (entry === undefined) {
        return Promise.resolve().then(() => handler(request));
      }

      try {
        return Promise.resolve(entry(request, () => dispatch(index + 1)));
      } catch (error) {
        return Promise.reject(error);
      }
    };

    return dispatch(0);
  };
}
