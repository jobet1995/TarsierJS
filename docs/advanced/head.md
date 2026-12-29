---
title: Head & SEO
---

# Head & SEO

`@jobet1995/head` manages document head entries — title, meta, link, script, style, and base — as
platform-neutral descriptors so the same entries can be collected during server rendering and
rendered into HTML.

## Usage

```ts
import { createHead, renderHead } from '@jobet1995/head';

const head = createHead({
  titleTemplate: '%s · Tarsier.js',
  defaultTitle: 'Tarsier.js',
});

head.set({ tag: 'title', text: 'Home' });
head.set({
  tag: 'meta',
  key: 'description',
  attrs: { name: 'description', content: 'See changes. React instantly.' },
});
head.set({
  tag: 'link',
  key: 'canonical',
  attrs: { rel: 'canonical', href: 'https://tarsier.dev/' },
});

const resolved = head.resolve();
// resolved.title === 'Home · Tarsier.js'
// resolved.entries === [meta, link]  (title entries are extracted into title)

const html = renderHead(resolved);
// <title>Home · Tarsier.js</title>
// <meta name="description" content="See changes. React instantly.">
// <link rel="canonical" href="https://tarsier.dev/">
```

During SSR, embed `renderHead(head.resolve())` in the document `<head>`. The package never touches
`document`, so it works in Node and during server rendering.

## Exports

| Export       | Description                                                             |
| ------------ | ----------------------------------------------------------------------- |
| `createHead` | Creates a head manager with optional `titleTemplate` and `defaultTitle` |
| `renderHead` | Renders a `ResolvedHead` as escaped HTML tags for SSR                   |

Types: `HeadEntry`, `HeadManager`, `HeadOptions`, `HeadTagName`, `ResolvedHead`.

## Behaviour

- `set(entry)` adds an entry. Entries with a `key` replace the existing entry **in place** (keeping
  its original position) or append when new; unkeyed entries append in call order.
- `remove(key)` removes entries with that key; `clear()` empties the manager.
- `resolve()` extracts `title` entries into the resolved `title` field (the last title text wins),
  applies `titleTemplate` by replacing every `%s` with the page title, or uses `defaultTitle` when
  no title entry is present. The remaining entries resolve in insertion order.
- `renderHead(resolved)` outputs the title first (when non-null), then entries separated by
  newlines. Attribute values and text are HTML-escaped; `meta`, `link`, and `base` are emitted as
  void tags without closing tags; `script` and `style` text is escaped inside their tags; invalid
  attribute names are skipped. Output is deterministic for identical resolved values.
- Head entries are plain objects with optional `key`, `attrs`, and `text`; `tag` accepts `title`,
  `meta`, `link`, `script`, `style`, and `base`.

## See also

- [Head API](/api/head)
- [Server-side rendering](/guide/capabilities)
