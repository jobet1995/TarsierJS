---
title: JSX
---

# JSX

::: warning Status: types only — not reactive (Phase 1/2)
The automatic JSX runtime entry points exist and are fully typed, but `jsx`, `jsxs`, and `jsxDEV`
throw "not implemented" errors. Ordinary JSX expressions are **not** automatically reactive; the
compiler and runtime semantics that could make them fine-grained have not been implemented.
:::

## Configuration

Tarsier.js uses the automatic JSX runtime:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@tarsier/core"
  }
}
```

That resolves to two package subpaths:

| Subpath                         | Exports                                    |
| ------------------------------- | ------------------------------------------ |
| `@tarsier/core/jsx-runtime`     | `jsx`, `jsxs`, `Fragment`, `JSX` namespace |
| `@tarsier/core/jsx-dev-runtime` | `jsxDEV`, `Fragment`, `JSX` namespace      |

## JSX inside `.trs` files

JSX is the only markup syntax in Tarsier.js. It is used in `.tsx` components and at the top of
`.trs` single-file components — TypeScript + JSX modules whose default export is the component,
optionally followed by one `@style` section. There is no separate template language. See
[Single-file components](/fundamentals/single-file-components) for the format and the (currently
placeholder) compiler API.

## Scoped JSX namespace

The `JSX` namespace is exported from `@tarsier/core/jsx-runtime` rather than declared globally. This
lets Tarsier.js JSX types coexist with other JSX libraries in the same project. Import it explicitly
when naming element types:

```ts
import type { JSX } from '@tarsier/core/jsx-runtime';

type ButtonElement = JSX.Element;
```

`src/types/jsx.d.ts` mirrors the namespace globally for tools that expect a global `JSX` namespace.
It is a source-only bridge and is not emitted to `dist`; the shipped types are generated from
`src/jsx-runtime/index.ts`.

## Intrinsic elements

`JSX.IntrinsicElements` derives its tags from TypeScript's `HTMLElementTagNameMap` and
`SVGElementTagNameMap`. Common tags (`a`, `button`, `form`, `img`, `input`, `label`, `select`,
`textarea`, `video`, `svg`, and others) have dedicated attribute interfaces; the remaining HTML tags
use `BaseAttributes` and SVG tags use `SVGAttributes`. There is no `any` in the public JSX types.

## TODO

- [ ] Implement the runtime factories and element representation (Phase 1).
- [ ] Define compiler semantics for dynamic expressions and fragments (Phase 2).
- [ ] Expand per-tag attribute types as the DOM prop model is implemented.
- [ ] Document reactivity rules only after the compiler and runtime agree on them.
