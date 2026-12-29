# @jobet1995/head

> Platform-neutral document head and SEO metadata management for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export       | Description                                                             |
| ------------ | ----------------------------------------------------------------------- |
| `createHead` | Creates a head manager with optional `titleTemplate` and `defaultTitle` |
| `renderHead` | Renders a `ResolvedHead` as escaped HTML tags for SSR                   |

Types: `HeadEntry`, `HeadManager`, `HeadOptions`, `HeadTagName`, `ResolvedHead`.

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
const html = renderHead(resolved);
// <title>Home · Tarsier.js</title>
// <meta name="description" content="See changes. React instantly.">
// <link rel="canonical" href="https://tarsier.dev/">
```

## Behaviour

- Supported tags: `title`, `meta`, `link`, `script`, `style`, and `base`.
- Keyed entries replace an existing entry with the same `key` in place (keeping its original
  position) or append when new; unkeyed entries append in call order.
- `remove(key)` removes entries with that key; `clear()` empties the manager.
- `resolve()` extracts `title` entries into the resolved `title` field (the last title wins),
  applies `titleTemplate` by replacing every `%s`, or falls back to `defaultTitle` when no title
  entry exists. Remaining entries resolve in insertion order.
- `renderHead` outputs the title first (when non-null), then entries separated by newlines.
  Attributes and text are HTML-escaped; `meta`, `link`, and `base` are emitted as void tags; invalid
  attribute names are skipped. Output is deterministic.
- Never touches `document`, so it works safely during server rendering; embed
  `renderHead(head.resolve())` in the document `<head>`.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies.
