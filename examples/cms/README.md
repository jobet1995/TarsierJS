# CMS example (placeholder)

This example demonstrates the planned CMS-like content structure for Tarsier.js: content lives in
Markdown files grouped into collections under `content/`.

```text
examples/cms/content/
├── authors/
│   └── jobet.md
├── pages/
│   └── about.md
└── posts/
    ├── fine-grained-reactivity.md
    └── hello-tarsier.md
```

Each Markdown file starts with YAML frontmatter (title, description, date, tags, and so on) and
continues with Markdown content. The app is intended to load these collections with
`@tarsier/content`, render them through Tarsier.js, and combine them with REST or GraphQL data
loaded through `@tarsier/data`.

## Status

This example is not runnable yet:

- `@tarsier/content`, `@tarsier/data`, `@tarsier/core`, and `@tarsier/runtime-dom` are placeholder
  packages that throw "not implemented" errors.
- `vite.config.ts` calls the placeholder `@tarsier/compiler/vite` plugin, which throws when Vite
  loads the config.
- `src/app.tsx` is a static shell and `src/main.tsx` is the planned bootstrap.
- `src/components/PostCard.trs` is a sample `.trs` single-file component for rendering a
  post; it is not compiled yet.

## TODO

- [ ] Define `posts`, `pages`, and `authors` collections with typed schemas (Phase 4).
- [ ] Query and render the Markdown entries in `src/app.tsx`.
- [ ] Fetch live data from a REST or GraphQL endpoint with `@tarsier/data`.
