// Content loader placeholder.
// TODO(Phase 4): read each collection directory from the filesystem, parse
// frontmatter, compile Markdown, validate frontmatter with the collection
// schema, and return typed entries keyed by collection name.
import type { LoadedContent, LoadContentOptions } from './loader-types.js';

/**
 * Loads every configured content collection from Markdown files (`.trm`, plus
 * `.md`) under `root`.
 *
 * @throws Error until the Phase 4 content layer is implemented.
 */
export function loadContent(options: LoadContentOptions): Promise<LoadedContent> {
  void options;
  throw new Error('@tarsier/content: loadContent() is not implemented yet.');
}
