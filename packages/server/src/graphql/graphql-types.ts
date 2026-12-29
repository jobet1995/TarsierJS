// Public types for the GraphQL endpoint handler.
import type { ApiRequest, ApiResponse } from '../http/http-types.js';

/** Options for `createGraphQLHandler`. */
export interface GraphQLHandlerOptions {
  /**
   * GraphQL schema. Tarsier.js does not bundle a GraphQL implementation yet, so
   * the schema is typed as `unknown` until that integration is chosen.
   */
  readonly schema: unknown;
  /** Builds the per-request GraphQL context. */
  readonly context?: (request: ApiRequest) => unknown;
  /** Path handled by the endpoint. Defaults to `"/graphql"`. */
  readonly path?: string;
  /** Status code used for executed GraphQL responses. Defaults to `200`. */
  readonly status?: number;
}

/** Executes GraphQL operations for one HTTP request. */
export type GraphQLHandler = (request: ApiRequest) => Promise<ApiResponse>;
