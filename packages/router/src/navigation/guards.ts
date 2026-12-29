// Navigation guard types and runner placeholder.
import type { RouteMatch } from '../routes/route-types.js';

/** Result returned by a navigation guard. Return `false` to cancel navigation. */
export type NavigationGuardResult = boolean | void | Promise<boolean | void>;

/** Guard invoked before navigation. */
export type NavigationGuard = (to: RouteMatch, from: RouteMatch | null) => NavigationGuardResult;

/**
 * Runs every guard in order and resolves to whether navigation may continue.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function runGuards(
  guards: readonly NavigationGuard[],
  to: RouteMatch,
  from: RouteMatch | null,
): Promise<boolean> {
  void guards;
  void to;
  void from;
  throw new Error('@tarsier/router: navigation guards are not implemented yet.');
}
