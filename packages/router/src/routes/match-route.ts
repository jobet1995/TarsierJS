// Route matching placeholder.
// TODO(Phase 3): implement path parsing, parameter extraction, nested route
// matching, and redirects.
import type { RouteLocation, RouteMatch, RouteRecord } from './route-types.js';

/** Options for `matchRoute`. */
export interface MatchOptions {
  /** Base path stripped from the location before matching. */
  readonly base?: string;
}

/**
 * Matches a location against a route table.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function matchRoute(
  routes: readonly RouteRecord[],
  location: RouteLocation,
  options?: MatchOptions,
): RouteMatch | null {
  void routes;
  void location;
  void options;
  throw new Error('@tarsier/router: matchRoute() is not implemented yet.');
}
