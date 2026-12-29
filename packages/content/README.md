# @tarsier/content

> CMS-like content collections, Markdown files, frontmatter parsing, and typed content queries for
> Tarsier.js.

**Status:** scaffolding only (Phase 4 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `collections/` — `defineCollection` and collection/entry/schema types
- `frontmatter/` — split Markdown files into frontmatter data and body
- `markdown/` — compile Markdown into renderable output with heading metadata
- `loader/` — load configured collections from a content root of `.trm` (and `.md`) Markdown files
- `query/` — typed access to loaded collections (`getCollection`)
- `search/` — build-time full-text search index over loaded content (`buildSearchIndex`)

## Planned content structure

Content is organised the way a CMS organises it: one directory per collection, one Tarsier Markdown
(`.trm`) file per entry, and typed frontmatter at the top of each file. `.trm` files use standard
Markdown syntax; plain `.md` files are also accepted by the loader.

```text
examples/cms/content/
├── authors/
│   └── jobet.trm
├── pages/
│   └── about.trm
└── posts/
    ├── fine-grained-reactivity.trm
    └── hello-tarsier.trm
```

```ts
import { defineCollection, getCollection, loadContent } from '@tarsier/content';

// Planned usage — every function currently throws "not implemented".
const posts = defineCollection({
  name: 'posts',
  directory: 'posts',
  schema: {
    parse(input) {
      // Validate and narrow frontmatter to a typed shape.
      return input as { title: string; description: string; date: string; tags: string[] };
    },
  },
});

const content = await loadContent({
  root: 'examples/cms/content',
  collections: [posts],
});

const entries = getCollection(content, 'posts');
```

## Existing behaviour

| Export             | Kind     | Current state        |
| ------------------ | -------- | -------------------- |
| `defineCollection` | function | Placeholder (throws) |
| `parseFrontmatter` | function | Placeholder (throws) |
| `compileMarkdown`  | function | Placeholder (throws) |
| `loadContent`      | function | Placeholder (throws) |
| `getCollection`    | function | Placeholder (throws) |
| `buildSearchIndex` | function | Placeholder (throws) |

Collection, entry, schema, frontmatter, Markdown, loader, and search types (`SearchIndex`,
`SearchDocument`, `SearchResult`, `SearchOptions`) are exported from the package root.

## Integration notes

- This package reads Markdown from the filesystem at build/server time, so its TypeScript project
  enables Node types and omits the `DOM` library.
- Markdown/MDX compilation is expected to integrate with `@tarsier/compiler` eventually. No
  workspace dependency is declared yet because the compiler has no Markdown/MDX pipeline.
- Rendering content through Tarsier.js components and routing (`@tarsier/router`) or SSG/SSR
  (`@tarsier/server-renderer`) is planned for Phase 4.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
