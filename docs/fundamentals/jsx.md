---
title: JSX
---

# JSX

Tarsier.js uses JSX with the automatic runtime. JSX compiles to element descriptors that
`@tarsierjs/runtime-dom` renders directly to DOM nodes and `@tarsierjs/server-renderer` renders to HTML.

## Configuration

Tarsier.js uses the automatic JSX runtime:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@tarsierjs/core"
  }
}
```

That resolves to two package subpaths:

| Subpath                           | Exports                                    |
| --------------------------------- | ------------------------------------------ |
| `@tarsierjs/core/jsx-runtime`     | `jsx`, `jsxs`, `Fragment`, `JSX` namespace |
| `@tarsierjs/core/jsx-dev-runtime` | `jsxDEV`, `Fragment`, `JSX` namespace      |

`jsx(type, props, key?)` and `jsxs(type, props, key?)` create the same element descriptor object:
`{ $$typeof: Symbol.for("tarsier.element"), type, props, key }`. `key` comes from the third argument
or the `key` prop and is removed from `props`. `jsxDEV` accepts the development-runtime arguments and
creates the same descriptor, ignoring its extra metadata. `Fragment` is
`Symbol.for("tarsier.fragment")`; fragment descriptors carry their children and render them in order.

## Rendering and reactivity

- **Intrinsic elements** use lowercase tag names (`"button"`, `"div"`). The DOM renderer creates HTML
  or SVG elements, applies attributes, classes, styles, events, and `ref`, and renders children.
- **Components** use function values `(props) => TarsierElement | null`. Returning `null` renders
  nothing.
- **Empty children** (`null`, `undefined`, booleans) render nothing; strings and numbers render as
  text.
- **Component reactivity.** Component functions run inside a reactive effect. When props or context
  change, or when a signal read in the component function changes, the component re-runs and
  reconciles its output.
- **Fine-grained thunks.** The Tarsier compiler (`compileSfc` and the Vite plugin for `.trs`, `.trx`,
  and `.tsx`) wraps dynamic expressions in intrinsic JSX attributes and children as zero-argument
  functions (`() => expression`). The DOM renderer binds each thunk with its own reactive effect, so
  changing that value updates only the affected DOM node without re-running the component. Expressions
  are classified conservatively; see the [Compiler API](/api/compiler). Without the thunk transform,
  dynamic expressions are evaluated during component render and update through component
  re-rendering.

## JSX inside `.trs` files

JSX is the only markup syntax in Tarsier.js. It is used in `.tsx` and `.trx` files and at the top of
`.trs` single-file components — TypeScript + JSX modules whose default export is the component,
optionally followed by one `@style` section. There is no separate template language. See
[Single-file components](/fundamentals/single-file-components) for the format and the compiler's
SFC compilation rules.

## Scoped JSX namespace

The `JSX` namespace is exported from `@tarsierjs/core/jsx-runtime` rather than declared globally. This
lets Tarsier.js JSX types coexist with other JSX libraries in the same project. Import it explicitly
when naming element types:

```ts
import type { JSX } from '@tarsierjs/core/jsx-runtime';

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
