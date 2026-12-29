// Content query placeholder.
// TODO(Phase 4): return the requested collection with typed data, with clear
// errors for unknown collections and schema mismatches.
import type { ContentEntry } from '../collections/collection-types.js';
import type { LoadedContent } from '../loader/loader-types.js';

/**
 * Returns the entries of a loaded collection.
 *
 * @throws Error until the Phase 4 content layer is implemented.
 */
export function getCollection<TData extends object = Readonly<Record<string, unknown>>>(
  content: LoadedContent,
  name: string,
): readonly ContentEntry<TData>[] {
  void content;
  void name;
  throw new Error('@tarsier/content: getCollection() is not implemented yet.');
}
