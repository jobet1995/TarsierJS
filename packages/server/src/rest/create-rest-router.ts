// REST router placeholder.
// TODO(Phase 5): match requests by method and path, extract named parameters
// from dynamic `:param` segments, and return `null` when nothing matches.
// Keep the implementation platform-neutral.
import type { RestRoute, RestRouter } from './rest-types.js';

/**
 * Creates a REST router from a route table.
 *
 * @throws Error until the Phase 5 server layer is implemented.
 */
export function createRestRouter(routes: readonly RestRoute[]): RestRouter {
  void routes;
  throw new Error('@tarsier/server: createRestRouter() is not implemented yet.');
}
