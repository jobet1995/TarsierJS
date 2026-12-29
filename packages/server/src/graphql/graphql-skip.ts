// Internal marker used by createServer to recognize a GraphQL handler response
// for a path the endpoint does not own, so lower-priority handlers can run.
import type { ApiResponse } from '../http/http-types.js';

const SKIPPED_GRAPHQL_RESPONSE = Symbol('tarsier.server.skippedGraphQLResponse');

export function markSkippedGraphQLResponse(response: ApiResponse): ApiResponse {
  Object.defineProperty(response, SKIPPED_GRAPHQL_RESPONSE, {
    configurable: false,
    enumerable: false,
    value: true,
    writable: false,
  });
  return response;
}

export function isSkippedGraphQLResponse(response: ApiResponse): boolean {
  return (response as unknown as Record<PropertyKey, unknown>)[SKIPPED_GRAPHQL_RESPONSE] === true;
}
