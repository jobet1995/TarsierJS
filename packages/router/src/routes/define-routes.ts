// Route table definition and validation.
import type { RouteRecord } from './route-types.js';

function validateRoute(route: unknown, depth: number): void {
  if (typeof route !== 'object' || route === null || Array.isArray(route)) {
    throw new TypeError('@jobet1995/router: route records must be objects.');
  }
  const record = route as Partial<RouteRecord>;
  if (typeof record.path !== 'string' || record.path.trim().length === 0) {
    if (depth > 0 && record.path === '') {
      // Empty child paths represent index routes and are allowed.
    } else {
      throw new TypeError('@jobet1995/router: route records require a non-empty `path` string.');
    }
  }
  if (record.name !== undefined && typeof record.name !== 'string') {
    throw new TypeError('@jobet1995/router: route `name` must be a string when provided.');
  }
  if (record.component !== undefined && typeof record.component !== 'function') {
    throw new TypeError('@jobet1995/router: route `component` must be a function when provided.');
  }
  if (record.redirect !== undefined && typeof record.redirect !== 'string') {
    throw new TypeError('@jobet1995/router: route `redirect` must be a string when provided.');
  }
  if (record.children !== undefined) {
    if (!Array.isArray(record.children)) {
      throw new TypeError('@jobet1995/router: route `children` must be an array.');
    }
    for (const child of record.children) {
      validateRoute(child, depth + 1);
    }
  }
}

/**
 * Defines a route table with literal type inference.
 *
 * The route table is validated structurally and returned unchanged so literal
 * path and name types are preserved for callers.
 */
export function defineRoutes<const TRoutes extends readonly RouteRecord[]>(
  routes: TRoutes,
): TRoutes {
  if (!Array.isArray(routes)) {
    throw new TypeError('@jobet1995/router: defineRoutes() expects an array of route records.');
  }
  for (const route of routes) {
    validateRoute(route, 0);
  }
  return routes;
}
