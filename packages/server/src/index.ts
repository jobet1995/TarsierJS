// Public entry point for @tarsier/server.
//
// Phase 5 priority: implement the platform-neutral server runtime, REST API
// routes, GraphQL endpoint handling, and middleware. Every runtime export below
// is a placeholder that throws a "not implemented" error.
export { createRestRouter } from './rest/create-rest-router.js';
export { createGraphQLHandler } from './graphql/create-graphql-handler.js';
export { composeMiddleware } from './middleware/compose-middleware.js';
export { createServer } from './server/create-server.js';
export type * from './types/index.js';
