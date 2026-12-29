---
title: Server API
---

# `@jobet1995/server` API

Platform-neutral REST routes, GraphQL endpoint handling, middleware, and a normalized request/
response server abstraction.

## Exports

| Export                 | Kind     | Description                                                                |
| ---------------------- | -------- | -------------------------------------------------------------------------- |
| `createRestRouter`     | function | Matches method/path routes with `:param` extraction and async handlers     |
| `createGraphQLHandler` | function | Handles GET/POST GraphQL requests using a callable or `{ execute }` schema |
| `composeMiddleware`    | function | Composes middleware around a handler in order with short-circuiting        |
| `createServer`         | function | Dispatches middleware → REST routers → GraphQL handlers → fallback         |

## Types

**HTTP:** `ApiRequest`, `ApiResponse`, `ApiHandler`, `HeaderMap`, `HttpMethod`

**REST:** `RestRoute`, `RestRouter`, `RouteContext`, `RouteHandler`, `RouteParams`

**GraphQL:** `GraphQLHandler`, `GraphQLHandlerOptions`

**Middleware & server:** `Middleware`, `ServerOptions`, `TarsierServer`

## Behaviour

- `createRestRouter` returns `null` when no route matches the method and path so `createServer` can
  try later routers or its fallback. `:param` segments are decoded.
- `composeMiddleware([...], handler)` runs middleware in order; returning a response short-circuits.
  Sync and async errors propagate.
- `createGraphQLHandler` accepts a schema that is either a callable executor or an object with
  `execute`. It parses `query`/`variables`/`operationName` from GET query parameters or a POST JSON
  body, builds a per-request context, returns JSON, and maps malformed requests (`400`), unsupported
  methods (`405`), missing schema (`501`), and execution errors (`500`). No GraphQL implementation is
  bundled.
- `createServer` resolves requests through middleware, REST routers, GraphQL handlers, and the
  optional fallback. It returns a consistent `404` when nothing matches and a `500` for uncaught
  errors.

## Host adapters

Use the sibling adapter packages to connect `createServer` to a real HTTP runtime:

```ts
import { createServer } from '@jobet1995/server';
import { toNodeHandler } from '@jobet1995/adapters/node';
// or: import { toFetchHandler } from '@jobet1995/adapters/fetch';

const server = createServer({
  rest: [restRouter],
  graphql: [graphqlHandler],
  fallback: renderPage,
});

const handler = toNodeHandler(server);
```

See [Server & API routes](/advanced/server) for a complete usage example.
