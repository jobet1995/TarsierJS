// Typed access to loaded content collections.
import type { ContentEntry } from '../collections/collection-types.js';
import type { LoadedContent } from '../loader/loader-types.js';

/**
 * Returns the entries of a loaded collection.
 *
 * @throws Error when `name` does not match a loaded collection.
 */
export function getCollection<TData extends object = Readonly<Record<string, unknown>>>(
  content: LoadedContent,
  name: string,
): readonly ContentEntry<TData>[] {
  if (!Object.prototype.hasOwnProperty.call(content.collections, name)) {
    const available = Object.keys(content.collections).sort();
    const suffix = available.length > 0 ? ` Available collections: ${available.join(', ')}.` : '';
    throw new Error(`@tarsierjs/content: unknown collection "${name}" (not found).${suffix}`);
  }
  const collection = content.collections[name];
  if (!collection) {
    throw new Error(`@tarsierjs/content: unknown collection "${name}".`);
  }
  return collection.entries as unknown as readonly ContentEntry<TData>[];
}
