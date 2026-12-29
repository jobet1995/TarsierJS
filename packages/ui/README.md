# @tarsier/ui

> Headless, unstyled, accessible UI primitives built for Tarsier.js direct DOM rendering.

**Status:** scaffolding only (Phase 6 priority). Every component is a typed placeholder that throws
when rendered.

## Primitives

| Component | Props type     | Current state        |
| --------- | -------------- | -------------------- |
| `Dialog`  | `DialogProps`  | Placeholder (throws) |
| `Menu`    | `MenuProps`    | Placeholder (throws) |
| `Tabs`    | `TabsProps`    | Placeholder (throws) |
| `Tooltip` | `TooltipProps` | Placeholder (throws) |
| `Switch`  | `SwitchProps`  | Placeholder (throws) |

## Design notes

- **Headless and unstyled:** Tarsier.js ships behavior and accessibility wiring, not a visual design
  system. You style with your own CSS or `@style` sections in `.trs` single-file components.
- **No wrapper components or macros:** primitives accept plain typed props and return
  `ComponentReturn`, so they work in `.tsx` and `.trs` files alike.
- **Fine-grained DOM updates:** focus, ARIA attributes, and open/checked state are intended to be
  updated through `@tarsier/reactivity` bindings without re-rendering subtrees.
- **Accessibility is the contract:** WAI-ARIA patterns, keyboard interaction, and focus management
  are the core of each primitive and must be covered by tests (Happy DOM plus browser E2E).
- Future primitives (Popover, Select, Accordion, Field) are tracked in the capabilities map.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/core`
