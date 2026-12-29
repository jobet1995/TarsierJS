// Public entry point for @tarsier/data.
//
// Phase 4 priority: implement typed REST and GraphQL data clients with shared
// request caching. Every runtime export below is a placeholder that throws a
// "not implemented" error.
export { createRestClient } from './rest/create-rest-client.js';
export { createGraphQLClient } from './graphql/create-graphql-client.js';
export { createRequestCache } from './cache/request-cache.js';
export type * from './types/index.js';
