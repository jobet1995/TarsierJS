# @tarsier/head

> SSR-ready document head and SEO metadata management for Tarsier.js applications.

**Status:** scaffolding only (Phase 5 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `head/` — `createHead` (`HeadManager`) for title, meta, link, script, style, and base entries;
  `renderHead` for server-side HTML output

```ts
import { renderHead, createHead } from '@tarsier/head';

// Planned usage — every function currently throws "not implemented".
const head = createHead({ titleTemplate: '%s · Tarsier.js', defaultTitle: 'Tarsier.js' });
head.set({ tag: 'meta', key: 'description', attrs: { name: 'description', content: '...' } });
const html = renderHead(head.resolve());
```

## Existing behaviour

| Export       | Kind     | Current state        |
| ------------ | -------- | -------------------- |
| `createHead` | function | Placeholder (throws) |
| `renderHead` | function | Placeholder (throws) |

`HeadEntry`, `HeadManager`, `HeadOptions`, `HeadTagName`, and `ResolvedHead` types are exported
from the package root.

## Design notes

- The package works on **descriptors** (plain objects), never on browser globals, so the same head
  entries can be collected during server rendering and reconciled during hydration.
- Title templates, deduplication by `key`, deterministic ordering, and HTML escaping are planned.
- Integration points: `@tarsier/server-renderer` (collect and stream head tags, hydrate without
  duplicates), `@tarsier/content` (SEO fields from frontmatter), and `@tarsier/router` (per-route
  head entries).

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
