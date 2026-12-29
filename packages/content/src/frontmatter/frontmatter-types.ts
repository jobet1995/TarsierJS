// Public types for Markdown frontmatter parsing.

/** Unvalidated frontmatter data parsed from a Markdown file. */
export type FrontmatterData = Readonly<Record<string, unknown>>;

/** Result of splitting a Markdown file into frontmatter data and body. */
export interface ParsedFrontmatter<TData extends object = FrontmatterData> {
  /** Parsed frontmatter key/value data. */
  readonly data: TData;
  /** Markdown body with the frontmatter block removed. */
  readonly body: string;
  /** Raw frontmatter text without its delimiters. */
  readonly raw: string;
}
