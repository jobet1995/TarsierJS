# CMS example (placeholder)

This example demonstrates the planned CMS-like content structure for Tarsier.js: content lives in
Tarsier Markdown (`.trm`) files grouped into collections under `content/`.

```text
examples/cms/
├── content/
│   ├── authors/
│   │   └── jobet.trm
│   ├── pages/
│   │   └── about.trm
│   └── posts/
│       ├── fine-grained-reactivity.trm
│       └── hello-tarsier.trm
├── src/
│   ├── app.trx              # app shell
│   ├── main.trx             # browser entry
│   └── components/
│       └── PostCard.trs
├── tarsier.config.trc       # project config placeholder
└── vite.config.ts
```

Each `.trm` file is Markdown with YAML frontmatter (title, description, date, tags, and so on)
followed by Markdown content. The app is intended to load these collections with `@tarsier/content`,
render them through Tarsier.js, and combine them with REST or GraphQL data loaded through
`@tarsier/data`.

## File types used

- `.trm` — Tarsier Markdown content for the `posts`, `pages`, and `authors` collections.
- `.trs` — Tarsier single-file component (`src/components/PostCard.trs`).
- `.trx` — Tarsier TypeScript + JSX app modules (`src/app.trx`, `src/main.trx`).
- `.trc` — Tarsier project config (`tarsier.config.trc`).
- `.ts` — Vite's own `vite.config.ts` (standard TypeScript).

## Status

This example is not runnable yet:

- `@tarsier/content`, `@tarsier/data`, `@tarsier/core`, and `@tarsier/runtime-dom` are placeholder
  packages that throw "not implemented" errors.
- `vite.config.ts` calls the placeholder `@tarsier/compiler/vite` plugin, which throws when Vite
  loads the config.
- `src/app.trx` is a static shell and `src/main.trx` is the planned bootstrap.
- The `.trx`, `.trs`, `.trm`, and `.trc` files are not compiled, loaded, or type-checked by Tarsier
  tooling yet.

## TODO

- [ ] Define `posts`, `pages`, and `authors` collections with typed schemas (Phase 4).
- [ ] Query and render the `.trm` entries in `src/app.trx`.
- [ ] Fetch live data from a REST or GraphQL endpoint with `@tarsier/data`.
- [ ] Load `tarsier.config.trc` through `@tarsier/cli` once the config loader exists.
