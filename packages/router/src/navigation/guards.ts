// Navigation guard types and runner.
import type { RouteMatch } from '../routes/route-types.js';

/** Result returned by a navigation guard. Return `false` to cancel navigation. */
export type NavigationGuardResult = boolean | void | Promise<boolean | void>;

/** Guard invoked before navigation. */
export type NavigationGuard = (to: RouteMatch, from: RouteMatch | null) => NavigationGuardResult;

/**
 * Runs every guard in order and resolves to whether navigation may continue.
 *
 * Guards are awaited sequentially. Returning `false` (synchronously or from a
 * promise) stops the chain and cancels navigation; `true` and `undefined`
 * allow it to continue.
 */
export async function runGuards(
  guards: readonly NavigationGuard[],
  to: RouteMatch,
  from: RouteMatch | null,
): Promise<boolean> {
  for (const guard of guards) {
    const result = await guard(to, from);
    if (result === false) return false;
  }
  return true;
}
