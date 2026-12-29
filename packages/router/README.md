# @tarsierjs/router

> Client-side routing with reactive route state, nested matching, guards, history integration, and
> `Link` / `RouterView` components.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                                      | Description                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| `defineRoutes(routes)`                      | Declares and validates a route table                                          |
| `matchRoute(routes, location, options?)`    | Matches a location; returns a `RouteMatch` or `null`                          |
| `createRouter(options)`                     | Creates a router backed by a reactive `current()` signal                      |
| `navigate(router, to)`                      | Programmatic navigation                                                       |
| `createHistoryAdapter(options?)`            | Browser history adapter, or in-memory history outside the browser             |
| `runGuards(guards, to, from)`               | Runs navigation guards sequentially (sync or async)                           |
| `Link`                                      | Renders an `<a>` that intercepts plain left clicks for client-side navigation |
| `RouterView`                                | Renders the matched route component with params/query/path/route props        |
| `parsePath`, `parseQuery`, `stringifyQuery` | Path split and query string helpers                                           |

Types: `Router`, `RouterOptions`, `RouteRecord`, `RouteLocation`, `RouteMatch`, `QueryParams`,
`NavigationGuard`, `NavigationGuardResult`, `HistoryAdapter`, `HistoryOptions`, `LinkProps`,
`MatchOptions`, `ParsedPath`.

## Usage

```tsx
import { createRouter, defineRoutes, Link, RouterView } from '@tarsierjs/router';
import Home from './pages/Home.trs';
import Post from './pages/Post.trs';

const router = createRouter({
  routes: defineRoutes([
    { path: '/', name: 'home', component: Home },
    { path: '/posts/:slug', name: 'post', component: Post },
    { path: '/home', redirect: '/' },
  ]),
});
await router.navigate('/posts/hello-tarsier');
```

- Route paths support static segments, `:param` segments, nested `children`, redirects, and
  specificity-based ranking.
- `RouterView` reads the active router's reactive `current()` signal. The most recently created
  active router is used by `Link` and `RouterView`; call `router.dispose()` when done.
- `Link` ignores modified clicks (Ctrl/Meta/Shift/Alt) and non-primary buttons.
- Guards run in order; returning `false` cancels navigation. Last-navigation-wins cancellation
  prevents stale async navigations from overwriting newer ones.

See the runnable `examples/routing` workspace application for a complete example.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/core`
- `@tarsierjs/runtime-dom`
