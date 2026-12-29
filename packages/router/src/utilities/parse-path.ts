// Path parsing placeholder.
// TODO(Phase 3): split a path into pathname, search, and hash components.

/** Parsed pieces of a location string. */
export interface ParsedPath {
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
}

/**
 * Splits a path string into its pathname, search, and hash components.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function parsePath(path: string): ParsedPath {
  void path;
  throw new Error('@tarsier/router: parsePath() is not implemented yet.');
}
