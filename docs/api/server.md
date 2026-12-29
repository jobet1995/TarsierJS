---
title: Server API
---

# `@tarsier/server` API

::: warning Status: scaffolding (Phase 5)
Every function below is a typed placeholder that throws "not implemented".
:::

## Planned exports

| Export                 | Kind     | Current state        |
| ---------------------- | -------- | -------------------- |
| `createRestRouter`     | function | Placeholder (throws) |
| `createGraphQLHandler` | function | Placeholder (throws) |
| `composeMiddleware`    | function | Placeholder (throws) |
| `createServer`         | function | Placeholder (throws) |

## Types

**HTTP:** `ApiRequest`, `ApiResponse`, `ApiHandler`, `HeaderMap`, `HttpMethod`

**REST:** `RestRoute`, `RestRouter`, `RouteContext`, `RouteHandler`, `RouteParams`

**GraphQL:** `GraphQLHandler`, `GraphQLHandlerOptions`

**Middleware & server:** `Middleware`, `ServerOptions`, `TarsierServer`

## See also

- [Server & API routes](/advanced/server)
