// Router factory backed by fine-grained reactivity from @jobet1995/reactivity.
import { createSignal } from '@jobet1995/reactivity';
import type { NavigationGuard } from '../navigation/guards.js';
import type { HistoryAdapter } from '../navigation/history.js';
import { createHistoryAdapter } from '../navigation/history.js';
import { navigateInternal } from '../navigation/navigate.js';
import { matchRoute } from '../routes/match-route.js';
import type { QueryParams, RouteLocation, RouteMatch, RouteRecord } from '../routes/route-types.js';
import { normalizeBase } from '../utilities/location.js';
import { removeActiveRouter, setActiveRouter } from './active-router.js';
import type { Router, RouterOptions } from './router-types.js';
import type { RouterState } from './router-state.js';
import { registerRouterState } from './router-state.js';

/**
 * Creates a client-side router.
 *
 * The current route match is stored in a Tarsier.js signal, so components that
 * read `router.current()` while rendering (such as `<RouterView>`) re-render
 * automatically after navigation.
 */
export function createRouter(options: RouterOptions): Router {
  const base = normalizeBase(options.base);
  const routes: readonly RouteRecord[] = options.routes;
  const guards: readonly NavigationGuard[] =
    options.guards !== undefined ? [...options.guards] : [];
  const injectedHistory = options.history !== undefined;
  const history: HistoryAdapter = options.history ?? createHistoryAdapter({ base });

  const matchHistoryLocation = (location: string): RouteMatch | null => {
    if (base.length > 0) {
      const based = matchRoute(routes, location, { base });
      if (based !== null || !injectedHistory) return based;
    }
    return matchRoute(routes, location);
  };

  const matchTarget = (path: string, query: QueryParams): RouteMatch | null =>
    matchRoute(routes, { path, query });

  const initialLocation = history.location;
  const [currentMatch, setCurrentMatch] = createSignal<RouteMatch | null>(
    matchHistoryLocation(initialLocation),
  );

  const state: RouterState = {
    routes,
    base,
    guards,
    history,
    readCurrent: () => currentMatch(),
    writeCurrent: (match: RouteMatch | null) => {
      setCurrentMatch(match);
    },
    matchHistoryLocation,
    matchTarget,
    disposed: false,
    navigationToken: 0,
    lastKnownLocation: initialLocation,
    suppressHistory: false,
    unsubscribe: null,
  };

  const router: Router = {
    current(): RouteMatch | null {
      return currentMatch();
    },

    navigate(to: RouteLocation): Promise<void> {
      return navigateInternal(router, to);
    },

    dispose(): void {
      if (state.disposed) return;
      state.disposed = true;
      state.navigationToken += 1;
      removeActiveRouter(router);

      const unsubscribe = state.unsubscribe;
      state.unsubscribe = null;
      if (unsubscribe !== null) unsubscribe();
    },
  };

  registerRouterState(router, state);
  setActiveRouter(router);

  const unsubscribe = history.listen((location: string) => {
    if (state.disposed || state.suppressHistory) return;
    if (location === state.lastKnownLocation) return;
    state.navigationToken += 1;
    state.lastKnownLocation = location;
    state.writeCurrent(matchHistoryLocation(location));
  });
  state.unsubscribe = unsubscribe;

  return router;
}
