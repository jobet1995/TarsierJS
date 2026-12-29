// Collection definition and entry types for the CMS-like content layer.

/** Schema applied to an entry's frontmatter data. */
export interface CollectionSchema<TData extends object> {
  /** Validates and normalises unknown frontmatter into typed data. */
  parse(input: unknown): TData;
}

/**
 * A CMS-like content collection. Each collection maps to one directory of
 * Markdown files, for example `content/posts/*.trm` (`.md` files are also
 * accepted).
 */
export interface CollectionDefinition<TData extends object = Readonly<Record<string, unknown>>> {
  /** Unique collection name used by queries (for example `"posts"`). */
  readonly name: string;
  /** Directory containing the collection's Markdown files, relative to the content root. */
  readonly directory: string;
  /** Optional schema applied to each entry's frontmatter. */
  readonly schema?: CollectionSchema<TData>;
}

/** A single Markdown-backed entry in a content collection. */
export interface ContentEntry<TData extends object = Readonly<Record<string, unknown>>> {
  /** Stable identifier, usually the collection-relative file path. */
  readonly id: string;
  /** Name of the collection the entry belongs to. */
  readonly collection: string;
  /** URL-friendly slug derived from the file path. */
  readonly slug: string;
  /** Root-relative path of the source Markdown file. */
  readonly filePath: string;
  /** Typed frontmatter data. */
  readonly data: TData;
  /** Raw Markdown body without the frontmatter block. */
  readonly body: string;
}
