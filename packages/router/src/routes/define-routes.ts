// Route table definition placeholder.
// TODO(Phase 3): validate route records and preserve literal route types.
import type { RouteRecord } from './route-types.js';

/**
 * Defines a route table with literal type inference.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function defineRoutes<const TRoutes extends readonly RouteRecord[]>(
  routes: TRoutes,
): TRoutes {
  void routes;
  throw new Error('@tarsier/router: defineRoutes() is not implemented yet.');
}
