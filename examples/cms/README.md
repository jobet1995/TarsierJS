# CMS example

Demonstrates Tarsier.js's CMS-like content layer with `@jobet1995/content`:

- `.trm` files under `content/` are grouped into `posts`, `pages`, and `authors` collections.
- `src/content.ts` imports the files with Vite `?raw`, parses YAML frontmatter, validates typed
  schemas with `defineCollection`, compiles Markdown with `compileMarkdown`, and builds a search
  index with `buildSearchIndex`.
- `src/app.trx` renders a reactive post list, a full Markdown article viewer, author names resolved
  from the `authors` collection, and live search results with excerpts.
- `src/components/PostCard.trs` uses scoped `@style` CSS; `src/components/MarkdownBody.trs` mounts
  compiled HTML through a ref. Untrusted content should keep `allowHtml: false` (the default).
- `src/styles.css` holds the page and Markdown layout styles (imported by `src/main.trx`).

```sh
npm start        # Vite dev server (alias for npm run dev)
npm run build    # production build
npm run preview  # preview the build
```

## Content layout

```text
examples/cms/
├── content/
│   ├── authors/jobet.trm
│   ├── pages/about.trm
│   └── posts/
│       ├── fine-grained-reactivity.trm
│       └── hello-tarsier.trm
├── src/
│   ├── app.trx              # reactive CMS UI
│   ├── content.ts           # parse, validate, compile, search
│   ├── main.trx             # browser entry
│   ├── styles.css           # global page/Markdown styles
│   └── components/
│       ├── MarkdownBody.trs
│       └── PostCard.trs
├── tarsier.config.trc       # project config convention (CLI .trc loading planned)
└── vite.config.ts
```

In a Node or SSG/server-rendering context, use `loadContent({ root, collections })` from
`@jobet1995/content` to read the same directory structure from disk instead of `?raw` imports.

## File types used

- `.trm` — Tarsier Markdown content for the `posts`, `pages`, and `authors` collections.
- `.trs` — Tarsier single-file components (`PostCard.trs`, `MarkdownBody.trs`).
- `.trx` — Tarsier TypeScript + JSX modules (`app.trx`, `main.trx`).
- `.trc` — Tarsier project config (`tarsier.config.trc`).
- `.ts` — typed content pipeline (`src/content.ts`) and Vite config (`vite.config.ts`).
