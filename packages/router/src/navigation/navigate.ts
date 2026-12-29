// Programmatic navigation placeholder.
// TODO(Phase 3): resolve the location, run guards, update history, and update
// the router's current match.
import type { Router } from '../router/router-types.js';
import type { RouteLocation } from '../routes/route-types.js';

/**
 * Navigates an existing router to `to`.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function navigate(router: Router, to: RouteLocation): Promise<void> {
  void router;
  void to;
  throw new Error('@tarsier/router: navigate() is not implemented yet.');
}
