# @jobet1995/server

> Platform-neutral server runtime with REST API routes, GraphQL endpoint handling, and middleware
> for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                 | Description                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `createRestRouter`     | Matches method/path routes with `:param` extraction and async handlers; returns `null` if none |
| `createGraphQLHandler` | Handles GET/POST GraphQL requests using a callable executor or `{ execute }` schema            |
| `composeMiddleware`    | Composes middleware in order around a handler, with short-circuiting                           |
| `createServer`         | Dispatches middleware → REST routers → GraphQL handlers → optional fallback                    |

Types: `ApiRequest`, `ApiResponse`, `ApiHandler`, `HeaderMap`, `HttpMethod`, `RestRoute`,
`RestRouter`, `RouteContext`, `RouteHandler`, `RouteParams`, `GraphQLHandler`,
`GraphQLHandlerOptions`, `Middleware`, `ServerOptions`, `TarsierServer`.

## Usage

```ts
import { createGraphQLHandler, createRestRouter, createServer } from '@jobet1995/server';

const rest = createRestRouter([
  {
    method: 'GET',
    path: '/api/posts/:slug',
    handler: async ({ params }) => ({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: { slug: params.slug },
    }),
  },
]);

const graphql = createGraphQLHandler({
  schema: async (request) => executeGraphQL(request),
});

const server = createServer({
  rest: [rest],
  graphql: [graphql],
  middleware: [],
  fallback: (request) => ({
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
    body: '<!doctype html><div id="root"></div>',
  }),
});

const response = await server.handle({
  method: 'GET',
  path: '/api/posts/hello-tarsier',
  headers: {},
  query: {},
});
```

## Behaviour

- **Platform-neutral:** the package omits DOM and Node types. Host adapters translate native
  requests/responses to `ApiRequest`/`ApiResponse`.
- **REST:** `:param` segments are decoded. Unmatched requests return `null` from the router so
  `createServer` can try later routers, GraphQL handlers, or its fallback.
- **GraphQL:** parses `query`/`variables`/`operationName` from GET query parameters or a POST JSON
  body, builds a per-request context, returns JSON, and maps malformed requests (`400`), unsupported
  methods (`405`), missing schema (`501`), and execution errors (`500`). No GraphQL runtime is
  bundled — supply a callable executor or an object with `execute`.
- **Middleware:** `composeMiddleware([...], handler)` runs middleware in order; returning a response
  short-circuits. Sync and async errors propagate.
- **Server:** resolution order is middleware, REST routers, GraphQL handlers, fallback; returns a
  consistent `404` when nothing matches and `500` for uncaught errors.

## Host adapters

```ts
import { toNodeHandler } from '@jobet1995/adapters/node';
// or: import { toFetchHandler } from '@jobet1995/adapters/fetch';

const handler = toNodeHandler(server);
```

See `@jobet1995/adapters` for Node HTTP and Fetch API bindings.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies.
