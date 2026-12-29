---
title: Router API
---

# `@jobet1995/router` API

Client-side routing with reactive route state, nested route matching, navigation guards, history
integration, and `<Link>` / `<RouterView>` components.

## Exports

| Export                                   | Kind      | Description                                                                    |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------ |
| `defineRoutes(routes)`                   | function  | Declares a route table with literal type inference and structural validation   |
| `matchRoute(routes, location, options?)` | function  | Matches a location against a route table and returns a `RouteMatch` or `null`  |
| `createRouter(options)`                  | function  | Creates a router backed by a reactive `current()` signal                       |
| `navigate(router, to)`                   | function  | Programmatically navigates an existing router                                  |
| `createHistoryAdapter(options?)`         | function  | Creates a browser history adapter, or an in-memory adapter outside the browser |
| `runGuards(guards, to, from)`            | function  | Runs navigation guards sequentially (sync or async)                            |
| `Link`                                   | component | Renders an `<a>` that intercepts plain left clicks for client-side navigation  |
| `RouterView`                             | component | Renders the matched route's component and passes params/query/path/route       |
| `parsePath(path)`                        | function  | Splits a location string into `pathname`, `search`, and `hash`                 |
| `parseQuery`, `stringifyQuery`           | function  | Parses and serialises query strings with percent-encoding                      |

## Types

`Router`, `RouterOptions`, `RouteRecord`, `RouteLocation`, `RouteMatch`, `QueryParams`,
`NavigationGuard`, `NavigationGuardResult`, `HistoryAdapter`, `HistoryOptions`, `LinkProps`,
`MatchOptions`, and `ParsedPath` are exported from the package root.

## Usage

```ts
import { createRouter, defineRoutes } from '@jobet1995/router';
import Home from './pages/Home.trs';
import Post from './pages/Post.trs';

const routes = defineRoutes([
  { path: '/', name: 'home', component: Home },
  { path: '/posts/:slug', name: 'post', component: Post },
  { path: '/home', redirect: '/' },
]);

const router = createRouter({
  routes,
  guards: [({ route }) => route.name !== 'admin' || isSignedIn()],
});

await router.navigate('/posts/hello-tarsier');
router.current(); // RouteMatch | null
router.dispose();
```

- Route paths support static segments, `:param` segments, nested `children`, redirects, and
  specificity-based ranking. Query strings merge with structured location objects.
- `createRouter` stores the current match in a signal. `RouterView` reads it during render, so it
  updates automatically on navigation. The most recently created active router is used by `Link`
  and `RouterView`; dispose routers when their owning component unmounts.
- `Link` ignores modified clicks (Ctrl/Meta/Shift/Alt) and non-primary buttons so normal browser
  behavior is preserved. It supports `to`, `replace`, `class`, and `children`.
- Navigation guards run in order. Returning `false` cancels navigation; async guards are awaited.
  Last-navigation-wins cancellation prevents stale navigations from overwriting newer ones.
- `createHistoryAdapter` uses `window.history`/`popstate` in browsers and falls back to an in-memory
  history in Node/SSR. Pass a custom `history` adapter to `createRouter` for deterministic tests.

See the runnable [`examples/routing`](https://github.com/jobet1995/tarsierjs/tree/master/examples/routing)
application for a complete example with `Link`, `RouterView`, route params, redirects, and scoped
page styles.
