// Internal location normalisation helpers shared by matching, history, and
// navigation. Not re-exported from the package entry point.
import type { QueryParams, RouteLocation } from '../routes/route-types.js';
import { parsePath } from './parse-path.js';
import { parseQuery, stringifyQuery } from './query-params.js';

/** Normalises a base path to `''` (none) or `/segment` without trailing slash. */
export function normalizeBase(base?: string): string {
  if (base === undefined || base.length === 0) return '';
  let normalized = base.trim();
  if (normalized.length === 0 || normalized === '/') return '';
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;
  while (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized === '/' ? '' : normalized;
}

/** Ensures a pathname begins with `/` and removes trailing slashes (except root). */
export function normalizePathname(pathname: string): string {
  let normalized = pathname.trim();
  if (normalized.length === 0) return '/';
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;
  while (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

/** Normalises a route path pattern while preserving a trailing wildcard token. */
export function normalizeRoutePath(pathname: string): string {
  let normalized = pathname.trim();
  if (normalized.length === 0) return '/';
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;
  while (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

/**
 * Returns true when `pathname` is `base` itself or lives beneath it.
 */
export function hasBasePrefix(pathname: string, base: string): boolean {
  if (base.length === 0) return true;
  const path = normalizePathname(pathname);
  return path === base || path.startsWith(`${base}/`);
}

/**
 * Strips `base` from `pathname`. Returns `null` when `base` is configured and
 * the pathname is outside it.
 */
export function stripBase(pathname: string, base: string): string | null {
  if (base.length === 0) return normalizePathname(pathname);
  const path = normalizePathname(pathname);
  if (path === base) return '/';
  if (path.startsWith(`${base}/`)) {
    return normalizePathname(path.slice(base.length));
  }
  return null;
}

/** Joins a path string with `base`, avoiding duplicate base prefixes. */
export function joinBase(pathname: string, base: string): string {
  if (base.length === 0) return pathname;
  if (
    pathname === base ||
    pathname.startsWith(`${base}/`) ||
    pathname.startsWith(`${base}?`) ||
    pathname.startsWith(`${base}#`)
  ) {
    return pathname;
  }
  if (pathname.length === 0) return `${base}/`;
  if (pathname.startsWith('/')) return `${base}${pathname}`;
  return `${base}/${pathname}`;
}

/** Resolved application location used internally by navigation. */
export interface ResolvedLocation {
  /** Application pathname without base. */
  readonly path: string;
  /** Parsed/merged query parameters. */
  readonly query: QueryParams;
  /** Hash fragment including `#`, or an empty string. */
  readonly hash: string;
  /** Serialised location without base. */
  readonly fullPath: string;
}

/** Resolves a string or structured route location into its canonical parts. */
export function resolveLocation(to: RouteLocation, base: string): ResolvedLocation {
  let parsedPath: string;
  let search: string;
  let hash: string;
  let query: Record<string, string>;

  if (typeof to === 'string') {
    const parsed = parsePath(to);
    parsedPath = parsed.pathname;
    search = parsed.search;
    hash = parsed.hash;
    query = { ...parseQuery(search) };
  } else {
    const parsed = parsePath(to.path);
    parsedPath = parsed.pathname;
    search = parsed.search;
    hash = parsed.hash;
    query = { ...parseQuery(search), ...(to.query ?? {}) };
  }

  let path = normalizePathname(parsedPath);
  if (base.length > 0) {
    const stripped = stripBase(path, base);
    if (stripped !== null) path = stripped;
  }

  const queryString = stringifyQuery(query);
  const fullPath = `${path}${queryString.length > 0 ? `?${queryString}` : ''}${hash}`;
  return { path, query, hash, fullPath };
}

/** Builds a canonical full path from already-resolved parts. */
export function buildFullPath(path: string, query: QueryParams, hash: string): string {
  const queryString = stringifyQuery(query);
  return `${normalizePathname(path)}${queryString.length > 0 ? `?${queryString}` : ''}${hash}`;
}
