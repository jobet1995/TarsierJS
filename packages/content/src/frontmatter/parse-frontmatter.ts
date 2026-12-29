// Frontmatter parser placeholder.
// TODO(Phase 4): parse YAML frontmatter delimited by `---` at the top of a
// Markdown file and return the remaining body unchanged.
import type { FrontmatterData, ParsedFrontmatter } from './frontmatter-types.js';

/**
 * Splits a Markdown document into frontmatter data and body.
 *
 * @throws Error until the Phase 4 content layer is implemented.
 */
export function parseFrontmatter<TData extends object = FrontmatterData>(
  source: string,
): ParsedFrontmatter<TData> {
  void source;
  throw new Error('@tarsier/content: parseFrontmatter() is not implemented yet.');
}
