// Platform-neutral Tarsier.js server runtime.
import type { ApiHandler, ApiRequest, ApiResponse, HeaderMap } from '../http/http-types.js';
import { composeMiddleware } from '../middleware/compose-middleware.js';
import { isSkippedGraphQLResponse } from '../graphql/graphql-skip.js';
import type { ServerOptions, TarsierServer } from './server-types.js';

const JSON_HEADERS: HeaderMap = { 'content-type': 'application/json' };

function notFoundResponse(): ApiResponse {
  return {
    status: 404,
    headers: JSON_HEADERS,
    body: { error: 'Not Found' },
  };
}

function internalErrorResponse(): ApiResponse {
  return {
    status: 500,
    headers: JSON_HEADERS,
    body: { error: 'Internal Server Error' },
  };
}

/**
 * Creates a platform-neutral Tarsier.js server.
 *
 * Requests pass through the configured middleware chain to a dispatcher that
 * tries REST routers in order, then GraphQL handlers in order, then the
 * fallback handler. If nothing matches a 404 response is returned; thrown
 * errors that are not handled by middleware become a 500 response.
 */
export function createServer(options: ServerOptions = {}): TarsierServer {
  const rest = options.rest ?? [];
  const graphql = options.graphql ?? [];
  const middleware = options.middleware ?? [];
  const fallback = options.fallback;

  const dispatch: ApiHandler = async (request: ApiRequest): Promise<ApiResponse> => {
    for (const router of rest) {
      const response = await router.handle(request);
      if (response !== null && response !== undefined) return response;
    }

    for (const handler of graphql) {
      const response = await handler(request);
      if (
        response !== null &&
        response !== undefined &&
        response.status !== 404 &&
        !isSkippedGraphQLResponse(response)
      ) {
        return response;
      }
    }

    if (fallback !== undefined) {
      return fallback(request);
    }

    return notFoundResponse();
  };

  const handler = composeMiddleware(middleware, dispatch);

  return {
    async handle(request: ApiRequest): Promise<ApiResponse> {
      try {
        return await handler(request);
      } catch {
        return internalErrorResponse();
      }
    },
  };
}
