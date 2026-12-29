# @tarsier/runtime-dom

> Browser DOM renderer for Tarsier.js: mounts component trees directly into the DOM and updates
> individual nodes through reactive bindings.

**Status:** scaffolding only (Phase 1 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error. No DOM is created or mutated yet.

## Responsibility

- `renderer/` — `createRenderer` (the browser `RendererAdapter` for `@tarsier/core`), `mount`,
  `unmount`, and low-level `insert`
- `elements/` — element, text node, and fragment creation
- `attributes/` — attribute, property, class, and style bindings
- `events/` — DOM event listener binding
- `directives/` — `show` and `ref` directives
- `bindings/` — fine-grained dynamic child and dynamic attribute bindings

## Design intent

The renderer is meant to bypass the virtual DOM: reactive bindings subscribe to the exact signal
reads made while computing a child, attribute, or text value, and update only the affected DOM
nodes. That design is **not implemented yet**; the files only establish the module layout and
provisional typed entry points.

## Browser adapter boundary

`createRenderer()` returns a `DomRenderer`, which aliases `RendererAdapter<DomContainer>` from
`@tarsier/core`. Application entry points compose the two packages:

```ts
// Planned composition; both functions currently throw "not implemented".
createApp(App, { renderer: createRenderer(), container });
```

`@tarsier/core` never imports this package, which keeps the dependency direction one-way:
`@tarsier/reactivity` → `@tarsier/core` → `@tarsier/runtime-dom`.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/core`
- `@tarsier/reactivity`
