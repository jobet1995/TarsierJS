// Router factory placeholder.
// TODO(Phase 3): create the router, listen to history changes, and expose the
// current match reactively once the router design is implemented.
import type { Router, RouterOptions } from './router-types.js';

/**
 * Creates a client-side router.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function createRouter(options: RouterOptions): Router {
  void options;
  throw new Error('@tarsier/router: createRouter() is not implemented yet.');
}
