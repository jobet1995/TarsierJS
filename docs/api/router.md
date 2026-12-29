---
title: Router API
---

# `@tarsier/router` API

::: warning Status: scaffolding (Phase 3)
`@tarsier/router` is a structural placeholder. Every function throws "not implemented" and every
component fails when rendered. No routing behaviour exists.
:::

## Planned exports

| Export                         | Kind      | Current state        |
| ------------------------------ | --------- | -------------------- |
| `defineRoutes`                 | function  | Placeholder (throws) |
| `matchRoute`                   | function  | Placeholder (throws) |
| `createRouter`                 | function  | Placeholder (throws) |
| `navigate`                     | function  | Placeholder (throws) |
| `createHistoryAdapter`         | function  | Placeholder (throws) |
| `runGuards`                    | function  | Placeholder (throws) |
| `Link`                         | component | Throws when rendered |
| `RouterView`                   | component | Throws when rendered |
| `parsePath`                    | function  | Placeholder (throws) |
| `parseQuery`, `stringifyQuery` | function  | Placeholder (throws) |

## Types

`Router`, `RouterOptions`, `RouteRecord`, `RouteLocation`, `RouteMatch`, `QueryParams`,
`NavigationGuard`, `NavigationGuardResult`, `HistoryAdapter`, `HistoryOptions`, `LinkProps`,
`MatchOptions`, and `ParsedPath` are exported from the package root.

## TODO

- [ ] Implement route matching, navigation, guards, and history integration (Phase 3).
- [ ] Decide how the current match is exposed reactively.
- [ ] Add runnable routing examples after implementation.
