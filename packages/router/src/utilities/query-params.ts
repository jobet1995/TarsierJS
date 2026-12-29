// Query string helpers with percent-encoding support.
import type { QueryParams } from '../routes/route-types.js';

function decodeComponent(value: string): string {
  const withSpaces = value.replace(/\+/g, ' ');
  try {
    return decodeURIComponent(withSpaces);
  } catch {
    return withSpaces;
  }
}

/**
 * Parses a query string (with or without a leading `?`).
 */
export function parseQuery(search: string): QueryParams {
  const query: Record<string, string> = {};
  const source = search.startsWith('?') ? search.slice(1) : search;
  if (source.length === 0) return query;

  for (const part of source.split('&')) {
    if (part.length === 0) continue;
    const equalsIndex = part.indexOf('=');
    const rawKey = equalsIndex === -1 ? part : part.slice(0, equalsIndex);
    const rawValue = equalsIndex === -1 ? '' : part.slice(equalsIndex + 1);
    const key = decodeComponent(rawKey);
    query[key] = decodeComponent(rawValue);
  }

  return query;
}

/**
 * Serialises query parameters into a query string without a leading `?`.
 */
export function stringifyQuery(query: QueryParams): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return parts.join('&');
}
