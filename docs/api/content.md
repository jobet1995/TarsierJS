---
title: Content API
---

# `@jobet1995/content` API

CMS-like Markdown collections, frontmatter parsing, Markdown compilation, and full-text search.

## Exports

| Export               | Kind     | Description                                                                 |
| -------------------- | -------- | --------------------------------------------------------------------------- |
| `defineCollection`   | function | Validates and declares a typed collection (`name`, `directory`, `schema?`)  |
| `parseFrontmatter`   | function | Splits YAML frontmatter from Markdown body                                  |
| `compileMarkdown`    | function | Compiles GFM Markdown to HTML and extracts headings                         |
| `loadContent`        | function | Recursively loads `.trm`/`.md` entries for configured collections (Node fs) |
| `getCollection`      | function | Returns a loaded collection's typed entries                                 |
| `buildSearchIndex`   | function | Builds a deterministic search index over loaded content                     |
| `restoreSearchIndex` | function | Restores a search index from its serialized string or snapshot              |

## Types

- Collections: `CollectionDefinition<TData>`, `CollectionSchema<TData>`, `ContentEntry<TData>`.
- Frontmatter: `FrontmatterData`, `ParsedFrontmatter<TData>` (`data`, `body`, `raw`).
- Loading/querying: `LoadContentOptions`, `LoadedCollection<TData>`, `LoadedContent`.
- Markdown: `CompiledMarkdown` (`html`, `headings`), `MarkdownHeading` (`depth`, `text`, `slug`),
  `MarkdownOptions` (`allowHtml?`, `gfm?`).
- Search: `SearchDocument`, `SearchOptions`, `SearchResult`, `SearchIndex`, `SerializedSearchIndex`,
  `SerializedSearchDocument`.

## Semantics

- **Frontmatter:** optional leading `---` block; supports quoted strings, numbers, booleans,
  `null`/`~`, dates as strings, block lists, inline arrays, nested mappings, and comments. Errors
  report the line number. Without frontmatter, `data` is `{}`, `raw` is `''`, `body` is the original
  source; otherwise `body` is preserved byte-for-byte after the closing delimiter.
- **Collections:** names must match `[A-Za-z0-9][A-Za-z0-9_-]*`; directories must be relative
  paths without leading/trailing whitespace, null bytes, empty segments, `.` or `..`.
  `schema.parse(input)` transforms/validates frontmatter.
- **Loading:** `loadContent` recursively discovers `.trm` and `.md` files, ignores other files,
  sorts entries by id, computes lowercase path slugs (word-separated path segments), and wraps
  schema/frontmatter failures with the entry file path. Entry `id` is collection-relative (including
  extension); `filePath` is root-relative.
- **Markdown:** GFM by default (`gfm: false` disables strikethrough/tables); headings get
  deduplicated slugs; raw HTML is escaped unless `allowHtml: true`; fenced code blocks include
  `language-*` classes; autolinks, blockquotes, ordered/unordered lists, tables, and hard breaks are
  supported. No MDX/JSX compilation is performed.
- **Search:** `buildSearchIndex` is async and accepts `LoadedContent` or a serialized index; options
  filter `collections` and `includeBody`. `restoreSearchIndex` performs the same restore
  synchronously. Results rank title matches above body matches using title/heading/tag/body
  weighting, include short excerpts, return no results for empty/punctuation-only queries, and
  support `limit`. The index implements `size`, `search(query, limit?)`, `documents()`,
  `serialize()`, and `toJSON()`.

## See also

- [Content & CMS guide](/advanced/content)
- [File types](/guide/file-types)
