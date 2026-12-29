// Platform-neutral REST router.
import type { ApiRequest, ApiResponse } from '../http/http-types.js';
import type { RestRoute, RestRouter, RouteParams } from './rest-types.js';

/** Normalizes a route or request path for matching. */
function normalizePath(path: string): string {
  let value = path;
  const queryIndex = value.indexOf('?');
  if (queryIndex >= 0) value = value.slice(0, queryIndex);
  const hashIndex = value.indexOf('#');
  if (hashIndex >= 0) value = value.slice(0, hashIndex);
  if (!value.startsWith('/')) value = `/${value}`;
  if (value.length > 1 && value.endsWith('/')) {
    value = value.replace(/\/+$/, '');
    if (value.length === 0) return '/';
  }
  return value;
}

function splitPath(path: string): readonly string[] {
  const normalized = normalizePath(path);
  if (normalized === '/') return [];
  return normalized.slice(1).split('/');
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function matchPath(routePath: string, requestPath: string): RouteParams | null {
  const routeSegments = splitPath(routePath);
  const requestSegments = splitPath(requestPath);
  if (routeSegments.length !== requestSegments.length) return null;

  const params: Record<string, string> = {};
  for (let index = 0; index < routeSegments.length; index += 1) {
    const routeSegment = routeSegments[index];
    const requestSegment = requestSegments[index];
    if (routeSegment === undefined || requestSegment === undefined) return null;

    if (routeSegment.startsWith(':') && routeSegment.length > 1) {
      const name = routeSegment.slice(1);
      params[name] = decodeSegment(requestSegment);
      continue;
    }

    if (routeSegment !== requestSegment) return null;
  }

  return params;
}

/**
 * Creates a REST router from a route table.
 *
 * Routes are matched in registration order by HTTP method and path. Dynamic
 * `:param` segments are captured into `RouteContext.params`, while static
 * segments must match exactly. Unmatched requests resolve to `null`.
 */
export function createRestRouter(routes: readonly RestRoute[]): RestRouter {
  const registeredRoutes = [...routes];

  return {
    routes: registeredRoutes,
    async handle(request: ApiRequest): Promise<ApiResponse | null> {
      const requestMethod = request.method.toUpperCase();

      for (const route of registeredRoutes) {
        if (route.method.toUpperCase() !== requestMethod) continue;
        const params = matchPath(route.path, request.path);
        if (params === null) continue;
        return route.handler(request, { params });
      }

      return null;
    },
  };
}
