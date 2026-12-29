// GraphQL endpoint handler placeholder.
// TODO(Phase 5): execute GraphQL operations against the configured schema for
// POST requests, build the per-request context, and return JSON responses with
// consistent GraphQL error reporting. Choose and document the backing GraphQL
// implementation before implementing this handler.
import type { GraphQLHandler, GraphQLHandlerOptions } from './graphql-types.js';

/**
 * Creates a GraphQL endpoint handler.
 *
 * @throws Error until the Phase 5 server layer is implemented.
 */
export function createGraphQLHandler(options: GraphQLHandlerOptions): GraphQLHandler {
  void options;
  throw new Error('@tarsier/server: createGraphQLHandler() is not implemented yet.');
}
