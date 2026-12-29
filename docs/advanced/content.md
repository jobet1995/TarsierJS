---
title: Content & CMS
---

# Content & CMS

::: warning Status: placeholder (Phase 4)
`@tarsier/content` is a typed placeholder package. Every function on this page throws
"not implemented", and nothing reads or renders Markdown yet.
:::

Tarsier.js treats content the way a CMS does: **collections of Markdown files** stored in a
predictable folder structure, with typed frontmatter and a loading pipeline that produces
queryable entries.

## CMS-like structure

```text
content/
├── authors/
│   └── jobet.md
├── pages/
│   └── about.md
└── posts/
    ├── fine-grained-reactivity.md
    └── hello-tarsier.md
```

- One directory per **collection** (`posts`, `pages`, `authors`).
- One **Markdown file** per entry, named after its slug.
- YAML **frontmatter** at the top of each file holds structured fields.
- The Markdown body holds the readable content.

A sample of this layout lives in `examples/cms/content` in this repository.

## Frontmatter and collections

```md
---
title: Hello, Tarsier.js
description: Introducing the framework.
date: 2026-12-29
tags:
  - announcement
draft: true
---

# Hello, Tarsier.js

Markdown body...
```

Collections are defined in code and can describe a schema for frontmatter:

```ts
import { defineCollection } from '@tarsier/content';

// Planned usage — defineCollection currently throws "not implemented".
const posts = defineCollection({
  name: 'posts',
  directory: 'posts',
});
```

## Planned pipeline

1. `parseFrontmatter` splits a Markdown file into frontmatter data and body.
2. `loadContent` reads each collection directory, parses entries, and validates frontmatter
   against the collection schema.
3. `compileMarkdown` compiles Markdown bodies into renderable output and heading metadata.
4. `getCollection` returns typed entries for an application to render.

```ts
// Planned usage — every function throws "not implemented".
import { getCollection, loadContent } from '@tarsier/content';

const content = await loadContent({ root: 'examples/cms/content', collections: [posts] });
const entries = getCollection(content, 'posts');
```

## Open design questions

- Markdown only, or MDX (Markdown + JSX)? That choice decides how closely the pipeline integrates
  with `@tarsier/compiler`.
- Whether content routes are generated automatically for `@tarsier/router` or wired manually.
- Which frontmatter schema library (if any) is built in, or whether the framework only defines the
  schema interface.
- How content is cached and invalidated during development.

## TODO

- [ ] Implement frontmatter parsing, Markdown compilation, collection loading, and typed queries
      (Phase 4).
- [ ] Integrate Markdown/MDX compilation with `@tarsier/compiler`.
- [ ] Document typed schemas and content queries with runnable examples.
