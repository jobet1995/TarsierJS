// Programmatic navigation: resolve the location, run guards, update history,
// and update the router's current match.
import type { Router } from '../router/router-types.js';
import type { RouteLocation, RouteMatch } from '../routes/route-types.js';
import { getRouterState } from '../router/router-state.js';
import { buildFullPath, resolveLocation } from '../utilities/location.js';

/** Internal options accepted by `<Link>` and the router implementation. */
export interface InternalNavigateOptions {
  /** Replace the current history entry instead of pushing a new one. */
  readonly replace?: boolean;
}

function isPromiseLike(value: unknown): value is PromiseLike<boolean | void> {
  return (
    (typeof value === 'object' || typeof value === 'function') &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * Navigates an existing router to `to`.
 *
 * Delegates to the router instance's `navigate` method.
 */
export function navigate(router: Router, to: RouteLocation): Promise<void> {
  return router.navigate(to);
}

/** Internal navigation implementation used by `createRouter` and `<Link>`. */
export function navigateInternal(
  router: Router,
  to: RouteLocation,
  options?: InternalNavigateOptions,
): Promise<void> {
  const state = getRouterState(router);
  if (state === undefined) return router.navigate(to);
  if (state.disposed) return Promise.resolve();

  const token = ++state.navigationToken;
  const resolved = resolveLocation(to, state.base);
  const target: RouteMatch | null = state.matchTarget(resolved.path, resolved.query);
  const from: RouteMatch | null = state.readCurrent();

  const finalPath = target !== null ? target.path : resolved.path;
  const finalQuery = target !== null ? target.query : resolved.query;
  const fullPath = buildFullPath(finalPath, finalQuery, resolved.hash);

  const isCurrent = (): boolean => !state.disposed && token === state.navigationToken;

  const commit = (): Promise<void> => {
    if (!isCurrent()) return Promise.resolve();

    state.suppressHistory = true;
    try {
      if (options?.replace === true) {
        state.history.replace(fullPath);
      } else {
        state.history.push(fullPath);
      }
    } catch (error) {
      return Promise.reject(error);
    } finally {
      state.suppressHistory = false;
    }

    if (!isCurrent()) return Promise.resolve();
    state.lastKnownLocation = state.history.location;
    state.writeCurrent(target);
    return Promise.resolve();
  };

  const runGuards = (): boolean | Promise<boolean> => {
    if (target === null) return true;
    const guards = state.guards;
    let index = 0;

    const step = (): boolean | Promise<boolean> => {
      while (index < guards.length) {
        const guard = guards[index];
        index += 1;
        if (guard === undefined) continue;

        const result = guard(target, from);
        if (isPromiseLike(result)) {
          return Promise.resolve(result).then((value) => {
            if (value === false) return false;
            if (!isCurrent()) return false;
            return step();
          });
        }
        if (result === false) return false;
        if (!isCurrent()) return false;
      }
      return true;
    };

    return step();
  };

  let outcome: boolean | Promise<boolean>;
  try {
    outcome = runGuards();
  } catch (error) {
    return Promise.reject(error);
  }

  if (typeof outcome === 'boolean') {
    if (!outcome) return Promise.resolve();
    return commit();
  }

  return outcome.then((allowed) => {
    if (!allowed) return;
    return commit();
  });
}
