// Collection definition helper placeholder.
// TODO(Phase 4): validate collection names and directories, and preserve the
// typed frontmatter schema for queries.
import type { CollectionDefinition } from './collection-types.js';

/**
 * Defines a CMS-like collection of Markdown entries.
 *
 * @throws Error until the Phase 4 content layer is implemented.
 */
export function defineCollection<TData extends object = Readonly<Record<string, unknown>>>(
  definition: CollectionDefinition<TData>,
): CollectionDefinition<TData> {
  void definition;
  throw new Error('@tarsier/content: defineCollection() is not implemented yet.');
}
