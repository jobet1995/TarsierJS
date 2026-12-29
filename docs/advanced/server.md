---
title: Server & API routes
---

# Server & API routes

::: warning Status: placeholder (Phase 5)
`@tarsier/server` is a typed placeholder package. Every function on this page throws
"not implemented".
:::

Tarsier.js includes a platform-neutral server layer for **REST API routes**, **GraphQL endpoint
handling**, **middleware**, and a fallback handler for page rendering. Host runtimes adapt their
native request/response objects to the normalized `ApiRequest` / `ApiResponse` shapes.

## Planned usage

```ts
import { createGraphQLHandler, createRestRouter, createServer } from '@tarsier/server';

// Planned usage — every function currently throws "not implemented".
const rest = createRestRouter([{ method: 'GET', path: '/api/posts/:slug', handler: getPost }]);
const graphql = createGraphQLHandler({ schema });

const server = createServer({
  rest: [rest],
  graphql: [graphql],
  middleware: [],
  fallback: renderPage,
});

const response = await server.handle(request);
```

## Existing exports

| Export                 | Kind     | Current state        |
| ---------------------- | -------- | -------------------- |
| `createRestRouter`     | function | Placeholder (throws) |
| `createGraphQLHandler` | function | Placeholder (throws) |
| `composeMiddleware`    | function | Placeholder (throws) |
| `createServer`         | function | Placeholder (throws) |

Types: `ApiRequest`, `ApiResponse`, `ApiHandler`, `HeaderMap`, `HttpMethod`, `RestRoute`,
`RestRouter`, `RouteContext`, `RouteHandler`, `RouteParams`, `GraphQLHandler`,
`GraphQLHandlerOptions`, `Middleware`, `ServerOptions`, `TarsierServer`.

## Design notes

- **Platform-neutral:** the package omits `DOM` and Node types. Host adapters (Node, serverless,
  edge) are planned and will translate native requests into `ApiRequest`.
- **REST:** routes match an HTTP method and path, extracting named parameters from `:param`
  segments. Unmatched requests return `null` from the router so the server can try the next
  handler.
- **GraphQL:** `GraphQLHandlerOptions.schema` is typed as `unknown` because no GraphQL
  implementation is bundled or chosen yet.
- **Resolution order (planned):** middleware → REST routers → GraphQL handlers → fallback; 404
  when nothing matches, consistent 500 responses for thrown errors.
- **Full-stack integrations:** `fallback` is intended for `@tarsier/server-renderer`, routes can
  read content from `@tarsier/content`, and handlers can share request/response conventions with
  `@tarsier/data`.

## TODO

- [ ] Implement `createRestRouter`, `createGraphQLHandler`, `composeMiddleware`, and `createServer`
      (Phase 5).
- [ ] Choose the GraphQL implementation and replace the `unknown` schema type.
- [ ] Add host adapters (Node, serverless, edge) and SSR/content integration.
