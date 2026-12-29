// Route matching for static, dynamic, and nested route tables.
import type { RouteLocation, RouteMatch, RouteRecord } from './route-types.js';
import {
  normalizeBase,
  normalizePathname,
  normalizeRoutePath,
  stripBase,
} from '../utilities/location.js';
import { parsePath } from '../utilities/parse-path.js';
import { parseQuery, stringifyQuery } from '../utilities/query-params.js';

/** Options for `matchRoute`. */
export interface MatchOptions {
  /** Base path stripped from the location before matching. */
  readonly base?: string;
}

type PatternSegment =
  | { readonly kind: 'static'; readonly value: string }
  | { readonly kind: 'param'; readonly name: string }
  | { readonly kind: 'wildcard' };

interface CompiledRoute {
  readonly record: RouteRecord;
  readonly pattern: string;
  readonly segments: readonly PatternSegment[];
  readonly depth: number;
}

interface RouteMatchCandidate {
  readonly compiled: CompiledRoute;
  readonly params: Record<string, string>;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function joinRoutePaths(parentPath: string, childPath: string): string {
  if (childPath.startsWith('/')) return normalizeRoutePath(childPath);
  const parent = normalizeRoutePath(parentPath);
  const child = childPath === '/' ? '' : childPath;
  if (child.length === 0) return parent;
  if (parent === '/') return normalizeRoutePath(`/${child}`);
  return normalizeRoutePath(`${parent}/${child}`);
}

function compilePattern(pattern: string): readonly PatternSegment[] {
  if (pattern === '*' || pattern === '/*') {
    return [{ kind: 'wildcard' }];
  }
  const segments: PatternSegment[] = [];
  for (const rawSegment of pattern.split('/')) {
    if (rawSegment.length === 0) continue;
    if (rawSegment === '*') {
      segments.push({ kind: 'wildcard' });
      continue;
    }
    if (rawSegment.startsWith(':')) {
      const name = rawSegment.slice(1);
      if (name.length === 0) {
        throw new Error(
          `@tarsierjs/router: invalid dynamic route segment "${rawSegment}" in "${pattern}".`,
        );
      }
      segments.push({ kind: 'param', name });
      continue;
    }
    segments.push({ kind: 'static', value: safeDecode(rawSegment) });
  }
  return segments;
}

function compileRoutes(routes: readonly RouteRecord[]): CompiledRoute[] {
  const compiled: CompiledRoute[] = [];

  const visit = (
    records: readonly RouteRecord[],
    parentPath: string | null,
    depth: number,
  ): void => {
    for (const record of records) {
      const fullPath =
        parentPath === null
          ? normalizeRoutePath(record.path)
          : joinRoutePaths(parentPath, record.path);
      compiled.push({
        record,
        pattern: fullPath,
        segments: compilePattern(fullPath),
        depth,
      });
      if (record.children !== undefined && record.children.length > 0) {
        visit(record.children, fullPath, depth + 1);
      }
    }
  };

  visit(routes, null, 0);
  return compiled;
}

function splitPathname(pathname: string): string[] {
  const segments: string[] = [];
  for (const rawSegment of pathname.split('/')) {
    if (rawSegment.length === 0) continue;
    segments.push(safeDecode(rawSegment));
  }
  return segments;
}

function matchCompiled(
  compiled: readonly CompiledRoute[],
  pathname: string,
): { readonly compiled: CompiledRoute; readonly params: Record<string, string> } | null {
  const pathSegments = splitPathname(pathname);
  let best: RouteMatchCandidate | null = null;

  for (const candidate of compiled) {
    const params: Record<string, string> = {};
    const pattern = candidate.segments;
    let matched = true;
    let wildcardIndex = -1;

    for (let index = 0; index < pattern.length; index += 1) {
      const segment = pattern[index];
      if (segment === undefined) continue;
      if (segment.kind === 'wildcard') {
        wildcardIndex = index;
        break;
      }
      const value = pathSegments[index];
      if (value === undefined) {
        matched = false;
        break;
      }
      if (segment.kind === 'static') {
        if (segment.value !== value) {
          matched = false;
          break;
        }
      } else {
        if (value.length === 0) {
          matched = false;
          break;
        }
        params[segment.name] = value;
      }
    }

    if (!matched) continue;
    if (wildcardIndex === -1) {
      if (pattern.length !== pathSegments.length) continue;
    } else if (wildcardIndex > pathSegments.length) {
      continue;
    }

    if (best === null || compareCandidates(candidate, best.compiled) > 0) {
      best = { compiled: candidate, params };
    }
  }

  return best === null ? null : { compiled: best.compiled, params: best.params };
}

function segmentWeight(segment: PatternSegment): number {
  if (segment.kind === 'static') return 2;
  if (segment.kind === 'param') return 1;
  return 0;
}

/** Compares candidates: more specific patterns win; declaration order breaks ties. */
function compareCandidates(left: CompiledRoute, right: CompiledRoute): number {
  const max = Math.max(left.segments.length, right.segments.length);
  for (let index = 0; index < max; index += 1) {
    const leftSegment = left.segments[index];
    const rightSegment = right.segments[index];
    const leftWeight = leftSegment === undefined ? -1 : segmentWeight(leftSegment);
    const rightWeight = rightSegment === undefined ? -1 : segmentWeight(rightSegment);
    if (leftWeight !== rightWeight) return leftWeight - rightWeight;
  }
  if (left.depth !== right.depth) return left.depth - right.depth;
  return 0;
}

function interpolateRedirect(target: string, params: Readonly<Record<string, string>>): string {
  return target.replace(/:([A-Za-z0-9_]+)/g, (match, name: string) => {
    const value = params[name];
    if (value === undefined) return match;
    return encodeURIComponent(value);
  });
}

function resolveRedirectTarget(target: string, currentPath: string): string {
  if (target.length === 0) return currentPath;
  if (target.startsWith('/')) return target;
  if (target.startsWith('?') || target.startsWith('#')) return `${currentPath}${target}`;
  const slashIndex = currentPath.lastIndexOf('/');
  const directory = slashIndex <= 0 ? '/' : currentPath.slice(0, slashIndex + 1);
  const base = directory.endsWith('/') ? directory : `${directory}/`;
  return normalizePathname(`${base}${target}`);
}

/**
 * Matches a location against a route table.
 *
 * Static, dynamic (`:param`), and nested child routes are supported. Redirect
 * records are followed to their final destination. Returns `null` when no
 * route matches.
 */
export function matchRoute(
  routes: readonly RouteRecord[],
  location: RouteLocation,
  options?: MatchOptions,
): RouteMatch | null {
  const parsed = typeof location === 'string' ? parsePath(location) : parsePath(location.path);
  let pathname = normalizePathname(parsed.pathname);
  let query: Record<string, string> =
    typeof location === 'string'
      ? { ...parseQuery(parsed.search) }
      : { ...parseQuery(parsed.search), ...(location.query ?? {}) };

  const base = normalizeBase(options?.base);
  if (base.length > 0) {
    const stripped = stripBase(pathname, base);
    if (stripped === null) return null;
    pathname = stripped;
  }

  const compiled = compileRoutes(routes);
  const visited = new Set<string>();
  let redirectCount = 0;

  while (true) {
    const key = `${pathname}?${stringifyQuery(query)}`;
    if (visited.has(key)) {
      throw new Error(`@tarsierjs/router: redirect loop detected for "${pathname}".`);
    }
    visited.add(key);

    const matched = matchCompiled(compiled, pathname);
    if (matched === null) return null;

    const record = matched.compiled.record;
    if (record.redirect !== undefined) {
      redirectCount += 1;
      if (redirectCount > 32) {
        throw new Error(`@tarsierjs/router: too many redirects while resolving "${pathname}".`);
      }

      const interpolated = interpolateRedirect(record.redirect, matched.params);
      const resolvedTarget = resolveRedirectTarget(interpolated, pathname);
      const targetParsed = parsePath(resolvedTarget);
      pathname = normalizePathname(targetParsed.pathname);
      const targetQuery = parseQuery(targetParsed.search);
      query = { ...query, ...targetQuery };
      continue;
    }

    return {
      route: record,
      path: pathname,
      params: matched.params,
      query,
    };
  }
}
