// Markdown compiler placeholder.
// TODO(Phase 4): compile Markdown (and MDX where configured) into renderable
// output, extracting headings and following the same security defaults as the
// rest of the framework. Decide how this pipeline integrates with
// @tarsier/compiler once its AST transforms exist.
import type { CompiledMarkdown, MarkdownOptions } from './markdown-types.js';

/**
 * Compiles Markdown source into HTML and heading metadata.
 *
 * @throws Error until the Phase 4 content layer is implemented.
 */
export function compileMarkdown(source: string, options?: MarkdownOptions): CompiledMarkdown {
  void source;
  void options;
  throw new Error('@tarsier/content: compileMarkdown() is not implemented yet.');
}
