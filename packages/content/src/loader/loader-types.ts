// Public types for loading CMS-like content trees from `.trm` (Tarsier
// Markdown) files; `.md` files are also accepted.
import type { CollectionDefinition, ContentEntry } from '../collections/collection-types.js';

/** Options for loading a CMS-like content tree from Markdown files. */
export interface LoadContentOptions {
  /** Root directory containing one subdirectory per collection. */
  readonly root: string;
  /**
   * Collections to load from `root`. Uses `object` as the data type so typed
   * `CollectionDefinition<TData>` values are accepted without casts.
   */
  readonly collections: readonly CollectionDefinition<object>[];
}

/** A collection with its loaded Markdown entries. */
export interface LoadedCollection<TData extends object = Readonly<Record<string, unknown>>> {
  readonly definition: CollectionDefinition<TData>;
  readonly entries: readonly ContentEntry<TData>[];
}

/** All collections loaded from a content root, keyed by collection name. */
export interface LoadedContent {
  readonly root: string;
  readonly collections: Readonly<Record<string, LoadedCollection>>;
}
