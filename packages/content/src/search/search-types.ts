// Public types for content search indexing.

/** A searchable document derived from one content entry. */
export interface SearchDocument {
  readonly id: string;
  readonly collection: string;
  readonly slug: string;
  readonly title: string;
  readonly body: string;
  readonly tags: readonly string[];
}

/** Options for `buildSearchIndex`. */
export interface SearchOptions {
  /** Collections to index. Defaults to every loaded collection. */
  readonly collections?: readonly string[];
  /** Include Markdown bodies in the index. Defaults to true. */
  readonly includeBody?: boolean;
}

/** A ranked search hit. */
export interface SearchResult {
  readonly document: SearchDocument;
  /** Relevance score; higher is more relevant. */
  readonly score: number;
  /** Short text excerpt around the best match. */
  readonly excerpt: string;
}

/** Searchable index over loaded content. */
export interface SearchIndex {
  readonly size: number;
  /** Searches indexed documents and returns at most `limit` ranked hits. */
  search(query: string, limit?: number): readonly SearchResult[];
  /** Returns every indexed document. */
  documents(): readonly SearchDocument[];
}
