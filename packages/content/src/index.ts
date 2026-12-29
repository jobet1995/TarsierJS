// Public entry point for @tarsier/content.
//
// Phase 4 priority: implement the CMS-like Markdown content layer. Every
// runtime export below is a placeholder that throws a "not implemented" error.
export { defineCollection } from './collections/define-collection.js';
export { parseFrontmatter } from './frontmatter/parse-frontmatter.js';
export { compileMarkdown } from './markdown/compile-markdown.js';
export { loadContent } from './loader/load-content.js';
export { getCollection } from './query/content-query.js';
export { buildSearchIndex } from './search/build-search-index.js';
export type * from './types/index.js';
