// Internal router state shared between the public factory, navigation helper,
// and components. Not part of the public API.
import type { NavigationGuard } from '../navigation/guards.js';
import type { HistoryAdapter } from '../navigation/history.js';
import type { QueryParams, RouteMatch, RouteRecord } from '../routes/route-types.js';
import type { Router } from './router-types.js';

export interface RouterState {
  readonly routes: readonly RouteRecord[];
  readonly base: string;
  readonly guards: readonly NavigationGuard[];
  readonly history: HistoryAdapter;
  readonly readCurrent: () => RouteMatch | null;
  readonly writeCurrent: (match: RouteMatch | null) => void;
  readonly matchHistoryLocation: (location: string) => RouteMatch | null;
  readonly matchTarget: (path: string, query: QueryParams) => RouteMatch | null;
  disposed: boolean;
  navigationToken: number;
  lastKnownLocation: string;
  suppressHistory: boolean;
  unsubscribe: (() => void) | null;
}

const routerStates = new WeakMap<Router, RouterState>();

export function registerRouterState(router: Router, state: RouterState): void {
  routerStates.set(router, state);
}

export function getRouterState(router: Router): RouterState | undefined {
  return routerStates.get(router);
}
