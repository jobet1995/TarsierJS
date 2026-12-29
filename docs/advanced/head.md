---
title: Head & SEO
---

# Head & SEO

::: warning Status: placeholder (Phase 5)
`@tarsier/head` is a typed placeholder package. Every function on this page throws
"not implemented".
:::

`@tarsier/head` manages document head entries — title, meta, link, script, style, and base — as
platform-neutral descriptors so the same entries can be collected during server rendering and
reconciled during hydration.

## Planned usage

```ts
import { createHead, renderHead } from '@tarsier/head';

// Planned usage — every function currently throws "not implemented".
const head = createHead({
  titleTemplate: '%s · Tarsier.js',
  defaultTitle: 'Tarsier.js',
});

head.set({
  tag: 'meta',
  key: 'description',
  attrs: { name: 'description', content: 'See changes. React instantly.' },
});

const html = renderHead(head.resolve());
```

## Existing exports

| Export       | Kind     | Current state        |
| ------------ | -------- | -------------------- |
| `createHead` | function | Placeholder (throws) |
| `renderHead` | function | Placeholder (throws) |

Types: `HeadEntry`, `HeadManager`, `HeadOptions`, `HeadTagName`, `ResolvedHead`.

## Design notes

- Entries are plain objects; the package never touches `document`, so it works in Node and during
  server rendering.
- Entries can be deduplicated by `key` (for example one `meta[name="description"]` per page), with
  deterministic ordering.
- `renderHead` must escape attribute values and text safely.
- Planned integrations: `@tarsier/server-renderer` (collect/stream head tags and hydrate without
  duplicates), `@tarsier/content` (SEO fields from frontmatter), and `@tarsier/router` (per-route
  head entries).

## TODO

- [ ] Implement `createHead` and `renderHead` (Phase 5).
- [ ] Define deduplication, ordering, and title template semantics precisely.
- [ ] Integrate with SSR streaming and hydration.
