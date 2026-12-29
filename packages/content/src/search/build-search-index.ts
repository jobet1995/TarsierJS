// Content search index placeholder.
// TODO(Phase 4): build a deterministic, dependency-light full-text index from
// loaded Markdown entries (title, headings, tags, body), runnable at build time
// (static output) and queryable in the browser. Define tokenisation, ranking,
// excerpt generation, and index serialisation before implementing.
import type { LoadedContent } from '../loader/loader-types.js';
import type { SearchIndex, SearchOptions } from './search-types.js';

/**
 * Builds a search index from loaded content.
 *
 * @throws Error until the Phase 4 content layer is implemented.
 */
export function buildSearchIndex(
  content: LoadedContent,
  options?: SearchOptions,
): Promise<SearchIndex> {
  void content;
  void options;
  throw new Error('@tarsier/content: buildSearchIndex() is not implemented yet.');
}
