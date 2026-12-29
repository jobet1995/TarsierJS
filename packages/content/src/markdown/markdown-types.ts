// Public types for Markdown compilation.

/** Heading extracted from a Markdown document. */
export interface MarkdownHeading {
  /** Heading depth, from 1 (`#`) to 6 (`######`). */
  readonly depth: 1 | 2 | 3 | 4 | 5 | 6;
  /** Plain-text heading content. */
  readonly text: string;
  /** URL-friendly anchor id. */
  readonly slug: string;
}

/** Options for Markdown compilation. */
export interface MarkdownOptions {
  /** Allow raw HTML embedded in Markdown. Defaults to false. */
  readonly allowHtml?: boolean;
  /** Enable GitHub Flavoured Markdown extensions. Defaults to true. */
  readonly gfm?: boolean;
}

/** Compiled Markdown output and extracted document metadata. */
export interface CompiledMarkdown {
  readonly html: string;
  readonly headings: readonly MarkdownHeading[];
}
