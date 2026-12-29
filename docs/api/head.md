---
title: Head API
---

# `@tarsierjs/head` API

Platform-neutral document head management and SSR HTML rendering.

## Exports

| Export       | Kind     | Description                                                         |
| ------------ | -------- | ------------------------------------------------------------------- |
| `createHead` | function | Creates a head manager with optional `titleTemplate`/`defaultTitle` |
| `renderHead` | function | Renders a `ResolvedHead` as escaped HTML tags                       |

## Types

- `HeadEntry` — `{ tag: HeadTagName; attrs?; text?; key? }`.
- `HeadTagName` — `'title' | 'meta' | 'link' | 'script' | 'style' | 'base'`.
- `HeadOptions` — `{ titleTemplate?: string; defaultTitle?: string }`.
- `ResolvedHead` — `{ title: string | null; entries: readonly HeadEntry[] }`.
- `HeadManager` — `set(entry)`, `remove(key)`, `clear()`, `resolve()`.

## Semantics

- Keyed entries replace existing entries with the same `key` in place; new entries append. Unkeyed
  entries append in call order.
- `title` entries are extracted during `resolve()`; the last title entry wins. `titleTemplate`
  replaces every `%s` with the page title; without a title entry, `defaultTitle` is used (or
  `null` when absent).
- `renderHead` outputs the title first (when present), then entries separated by newlines.
  Attributes and text are HTML-escaped; `meta`/`link`/`base` are void tags; `script`/`style` text is
  escaped inside the tags; invalid attribute names are skipped.
- Never touches `document`; safe during SSR.

## See also

- [Head & SEO guide](/advanced/head)
