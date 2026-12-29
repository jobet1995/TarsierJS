// Router instance types.
import type { NavigationGuard } from '../navigation/guards.js';
import type { HistoryAdapter } from '../navigation/history.js';
import type { RouteLocation, RouteMatch, RouteRecord } from '../routes/route-types.js';

/** Options for `createRouter`. */
export interface RouterOptions {
  /** Route table matched against the current location. */
  readonly routes: readonly RouteRecord[];
  /** Base path prepended to every route. */
  readonly base?: string;
  /** Guards evaluated before each navigation. */
  readonly guards?: readonly NavigationGuard[];
  /** Optional history adapter; defaults to browser history (or memory in Node). */
  readonly history?: HistoryAdapter;
}

/** Client-side router instance. */
export interface Router {
  /** Returns the current route match, or `null` before the first match. */
  current(): RouteMatch | null;
  /** Navigates to a new location. */
  navigate(to: RouteLocation): Promise<void>;
  /** Stops listening to history changes and disposes router state. */
  dispose(): void;
}
