// Server runtime placeholder.
// TODO(Phase 5): dispatch each request through middleware, REST routers,
// GraphQL handlers, and the fallback handler; convert unmatched requests to a
// 404 response and thrown errors to consistent 500 responses. Host adapters
// (Node, serverless, edge) and SSR/content/data integration arrive later.
import type { ServerOptions, TarsierServer } from './server-types.js';

/**
 * Creates a platform-neutral Tarsier.js server.
 *
 * @throws Error until the Phase 5 server layer is implemented.
 */
export function createServer(options?: ServerOptions): TarsierServer {
  void options;
  throw new Error('@tarsier/server: createServer() is not implemented yet.');
}
