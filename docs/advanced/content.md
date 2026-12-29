---
title: Content & CMS
---

# Content & CMS

Tarsier.js treats content the way a CMS does: **collections of Markdown files** stored in a
predictable folder structure, with typed frontmatter and a loading pipeline that produces queryable
entries. Tarsier content files use the **`.trm`** extension (Tarsier Markdown); plain `.md` files are
also accepted, and the syntax is standard Markdown either way.

## CMS-like structure

```text
content/
├── authors/
│   └── jobet.trm
├── pages/
│   └── about.trm
└── posts/
    ├── fine-grained-reactivity.trm
    └── hello-tarsier.trm
```

- One directory per **collection** (`posts`, `pages`, `authors`).
- One **`.trm` file** per entry, named after its slug (`.md` also works, including nested folders).
- YAML **frontmatter** at the top of each file holds structured fields.
- The Markdown body holds the readable content.

A sample of this layout lives in `examples/cms/content` in this repository. See
[File types](/guide/file-types) for all Tarsier extensions.

## Frontmatter and collections

```md
---
title: Hello, Tarsier.js
description: Introducing the framework.
date: 2026-12-29
tags:
  - announcement
draft: false
---

# Hello, Tarsier.js

Markdown body...
```

Collections are declared in code with an optional schema for frontmatter:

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

const content = await loadContent({
  root: 'examples/cms/content',
  collections: [posts],
});
const entries = getCollection<PostData>(content, 'posts');
```

## Pipeline

1. `parseFrontmatter(source)` splits optional leading YAML frontmatter (`---` delimited) from the
   Markdown body. It supports quoted strings, numbers, booleans, `null`/`~`, dates as strings, block
   lists, inline arrays, nested mappings, and comments; malformed blocks throw with the line number.
   Without frontmatter it returns `{ data: {}, raw: '', body: source }`, and the body is preserved
   byte-for-byte.
2. `defineCollection({ name, directory, schema? })` validates the collection name/directory and
   returns the definition with its optional schema.
3. `loadContent({ root, collections })` recursively reads `.trm` and `.md` entries from each
   collection directory, ignoring other files, parses frontmatter/body, applies the collection
   schema, and returns typed `ContentEntry` values sorted by id. Errors include the file path (and
   line for malformed frontmatter). Slugs are lowercase path-based slugs (`Guides/Getting
Started.md` → `guides/getting-started`).
4. `getCollection(content, name)` returns the typed entries of a loaded collection and throws a
   clear error for unknown names.
5. `compileMarkdown(source, options?)` compiles Markdown to HTML with extracted heading metadata
   (`depth`, `text`, `slug`). It supports GitHub Flavoured Markdown by default (headings with
   deduplicated ids, emphasis, strikethrough, inline code, fenced code blocks, links, images,
   autolinks, blockquotes, ordered/unordered/task lists, tables, thematic breaks, and hard breaks).
   Raw HTML is escaped unless `allowHtml: true`; `gfm:
false` disables strikethrough/tables. There is no MDX/JSX compiler: component-like tags are
   escaped as text.
6. `await buildSearchIndex(content, options?)` builds a deterministic full-text index over titles,
   headings, tags, and bodies (optionally filtering `collections` or excluding bodies with
   `includeBody: false`). `search(query, limit?)` returns ranked `SearchResult`s with title matches
   ranked above body matches and short excerpts. `index.serialize()` plus `restoreSearchIndex()`
   (or passing a serialized string/snapshot back to `buildSearchIndex`) supports static builds and
   browser-side search.

```ts
import { buildSearchIndex, restoreSearchIndex } from '@jobet1995/content';

const index = await buildSearchIndex(content, { collections: ['posts'] });
const serialized = index.serialize(); // JSON string for static hosting
const restored = restoreSearchIndex(serialized);
const hits = restored.search('reactivity', 5);
```

## Loading content in browser examples

`loadContent` uses the Node filesystem at build/server time. Browser-only examples can import
`.trm` files with Vite's `?raw` imports and use `parseFrontmatter`, `compileMarkdown`, and
`buildSearchIndex` directly; see `examples/cms`.

## See also

- [Content API](/api/content)
- [Search in the capability map](/guide/capabilities)
- [File types](/guide/file-types)
