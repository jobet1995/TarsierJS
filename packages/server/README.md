# @tarsier/server

> Platform-neutral server runtime, REST API routes, GraphQL endpoint handling, and middleware for
> Tarsier.js.

**Status:** scaffolding only (Phase 5 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `http/` — normalized `ApiRequest`, `ApiResponse`, `ApiHandler`, `HttpMethod`, and `HeaderMap`
  types
- `rest/` — `createRestRouter` for method + path routes with dynamic `:param` segments
- `graphql/` — `createGraphQLHandler` for a GraphQL endpoint
- `middleware/` — `Middleware` type and `composeMiddleware`
- `server/` — `createServer` (`TarsierServer`) routing requests through REST routers, GraphQL
  handlers, middleware, and a fallback handler

```ts
import { createServer } from '@tarsier/server';

// Planned usage — currently throws "not implemented".
const server = createServer({
  rest: [restRouter],
  graphql: [graphqlHandler],
  fallback: renderPage,
});

const response = await server.handle(request);
```

## Existing behaviour

| Export                 | Kind     | Current state        |
| ---------------------- | -------- | -------------------- |
| `createRestRouter`     | function | Placeholder (throws) |
| `createGraphQLHandler` | function | Placeholder (throws) |
| `composeMiddleware`    | function | Placeholder (throws) |
| `createServer`         | function | Placeholder (throws) |

`ApiRequest`, `ApiResponse`, `ApiHandler`, `HeaderMap`, `HttpMethod`, `RestRoute`, `RestRouter`,
`RouteContext`, `RouteHandler`, `RouteParams`, `GraphQLHandler`, `GraphQLHandlerOptions`,
`Middleware`, `ServerOptions`, and `TarsierServer` types are exported from the package root.

## Design notes

- **Platform-neutral by design:** the package omits both `DOM` and Node types. Host adapters (Node,
  serverless, edge) will translate native requests into `ApiRequest` and responses back out. This
  keeps the routing, middleware, and API logic testable without binding to one runtime.
- **No GraphQL implementation bundled yet:** `GraphQLHandlerOptions.schema` is typed as `unknown`
  until a backing GraphQL implementation is chosen and documented.
- **Full-stack integration points:** `fallback` is intended for page rendering through
  `@tarsier/server-renderer`, content routes can read `@tarsier/content`, and API handlers can use
  `@tarsier/data` conventions. None of these integrations are implemented or declared as
  dependencies yet.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
