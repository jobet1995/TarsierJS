// Path parsing helpers.

/** Parsed pieces of a location string. */
export interface ParsedPath {
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
}

/**
 * Splits a path string into its pathname, search, and hash components.
 *
 * The returned `search` includes its leading `?` when present and `hash`
 * includes its leading `#` when present.
 */
export function parsePath(path: string): ParsedPath {
  let rest = path;
  let hash = '';

  const hashIndex = rest.indexOf('#');
  if (hashIndex !== -1) {
    hash = rest.slice(hashIndex);
    rest = rest.slice(0, hashIndex);
  }

  let search = '';
  const searchIndex = rest.indexOf('?');
  if (searchIndex !== -1) {
    search = rest.slice(searchIndex);
    rest = rest.slice(0, searchIndex);
  }

  return { pathname: rest, search, hash };
}
