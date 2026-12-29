// GraphQL client factory placeholder.
// TODO(Phase 4): send query/mutation documents to the endpoint, merge headers,
// surface GraphQL errors consistently, and integrate with the request cache.
// Keep the implementation platform-neutral (no DOM-only APIs).
import type { GraphQLClient, GraphQLClientOptions } from './graphql-types.js';

/**
 * Creates a typed GraphQL client.
 *
 * @throws Error until the Phase 4 data layer is implemented.
 */
export function createGraphQLClient(options: GraphQLClientOptions): GraphQLClient {
  void options;
  throw new Error('@tarsier/data: createGraphQLClient() is not implemented yet.');
}
