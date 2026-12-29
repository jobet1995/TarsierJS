# @jobet1995/content

> CMS-like Markdown collections (`.trm`), frontmatter parsing, Markdown compilation, and full-text
> search for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export               | Description                                                                   |
| -------------------- | ----------------------------------------------------------------------------- |
| `defineCollection`   | Declares a typed collection (`name`, relative `directory`, optional `schema`) |
| `parseFrontmatter`   | Splits leading YAML frontmatter from the Markdown body                        |
| `compileMarkdown`    | Compiles GFM Markdown to HTML with heading metadata                           |
| `loadContent`        | Recursively loads `.trm`/`.md` entries from a content root (Node filesystem)  |
| `getCollection`      | Returns typed entries for a loaded collection                                 |
| `buildSearchIndex`   | Async: builds a deterministic search index (or restores serialized data)      |
| `restoreSearchIndex` | Restores a search index from `serialize()`/`toJSON()` output                  |

Types include `CollectionDefinition`, `CollectionSchema`, `ContentEntry`, `FrontmatterData`,
`ParsedFrontmatter`, `LoadContentOptions`, `LoadedCollection`, `LoadedContent`, `CompiledMarkdown`,
`MarkdownHeading`, `MarkdownOptions`, `SearchDocument`, `SearchOptions`, `SearchResult`,
`SearchIndex`, `SerializedSearchIndex`.

## Usage

```ts
import { defineCollection, getCollection, loadContent } from '@jobet1995/content';

interface PostData {
  readonly title: string;
  readonly tags: readonly string[];
}

const posts = defineCollection<PostData>({
  name: 'posts',
  directory: 'posts',
  schema: {
    parse(input) {
      const record = input as Record<string, unknown>;
      return {
        title: String(record['title'] ?? ''),
        tags: Array.isArray(record['tags']) ? record['tags'].map(String) : [],
      };
    },
  },
});

const content = await loadContent({ root: 'content', collections: [posts] });
const entries = getCollection<PostData>(content, 'posts');
```

```ts
import {
  buildSearchIndex,
  compileMarkdown,
  parseFrontmatter,
  restoreSearchIndex,
} from '@jobet1995/content';

const { data, body } = parseFrontmatter(source);
const { html, headings } = compileMarkdown(body);
const content = await loadContent({ root: 'content', collections: [posts] });
const index = await buildSearchIndex(content, { collections: ['posts'] });
const json = index.serialize();
const hits = restoreSearchIndex(json).search('reactivity', 5);
```

## Behaviour

- **Frontmatter:** optional leading `---` block with quoted strings, numbers, booleans,
  `null`/`~`, dates as strings, block and inline lists, nested mappings, and comments. Malformed
  blocks throw with line numbers; bodies are preserved byte-for-byte.
- **Loading:** recursively reads `.trm` and `.md` files, ignores other files, derives lowercase
  path-based slugs, sorts entries by id, and wraps schema/frontmatter errors with the file path.
- **Markdown:** GFM by default (headings with deduplicated ids, emphasis, strikethrough, inline
  code, fenced code blocks, links/images, autolinks, blockquotes, lists, tables, hard breaks).
  Raw HTML is escaped unless `allowHtml: true`; `gfm: false` disables strikethrough/tables. No
  MDX/JSX compilation is performed.
- **Search:** indexes titles, headings, tags, and optionally bodies; options filter `collections`
  and `includeBody`; results rank title matches above body matches, include excerpts, and support
  `limit`. `search()` returns no results for empty/punctuation-only queries.
- Browser-only applications can import `.trm` files with Vite `?raw` and use `parseFrontmatter`,
  `compileMarkdown`, and `buildSearchIndex` directly (see `examples/cms`).

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies. `loadContent` uses Node's `fs/promises` at build/server time; the rest of
the package is platform-neutral.
