// Query string helpers placeholder.
// TODO(Phase 3): implement query parsing and serialisation with encoding.
import type { QueryParams } from '../routes/route-types.js';

/**
 * Parses a query string (with or without a leading `?`).
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function parseQuery(search: string): QueryParams {
  void search;
  throw new Error('@tarsier/router: parseQuery() is not implemented yet.');
}

/**
 * Serialises query parameters into a query string without a leading `?`.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function stringifyQuery(query: QueryParams): string {
  void query;
  throw new Error('@tarsier/router: stringifyQuery() is not implemented yet.');
}
