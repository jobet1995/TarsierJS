---
title: Server & API routes
---

# Server & API routes

`@tarsierjs/server` provides a platform-neutral server layer for **REST API routes**, **GraphQL
endpoint handling**, **middleware**, and a fallback handler for page rendering. Host runtimes adapt
their native request/response objects to the normalized `ApiRequest` / `ApiResponse` shapes.

## Usage

```ts
import { createGraphQLHandler, createRestRouter, createServer } from '@tarsierjs/server';
import type { ApiHandler, ApiRequest } from '@tarsierjs/server';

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

// Provide a schema from your preferred GraphQL library as a callable or { execute }.
const graphql = createGraphQLHandler({
  schema: async (request) => executeGraphQL(request),
});

const fallback: ApiHandler = (request: ApiRequest) => ({
  status: 200,
  headers: { 'content-type': 'text/html; charset=utf-8' },
  body: '<!doctype html><div id="root"></div>',
});

const server = createServer({
  rest: [rest],
  graphql: [graphql],
  middleware: [],
  fallback,
});

const response = await server.handle({
  method: 'GET',
  path: '/api/posts/hello-tarsier',
  headers: {},
  query: {},
});
```

## Exports

| Export                 | Kind     | Description                                                                    |
| ---------------------- | -------- | ------------------------------------------------------------------------------ |
| `createRestRouter`     | function | Method/path matching, `:param` extraction, async handlers; `null` if unmatched |
| `createGraphQLHandler` | function | GET/POST GraphQL handling with callable or `{ execute }` schema                |
| `composeMiddleware`    | function | Ordered middleware composition with short-circuiting                           |
| `createServer`         | function | Middleware → REST → GraphQL → fallback resolution with 404/500 handling        |

Types: `ApiRequest`, `ApiResponse`, `ApiHandler`, `HeaderMap`, `HttpMethod`, `RestRoute`,
`RestRouter`, `RouteContext`, `RouteHandler`, `RouteParams`, `GraphQLHandler`,
`GraphQLHandlerOptions`, `Middleware`, `ServerOptions`, `TarsierServer`.

## Design notes

- **Platform-neutral:** the package omits `DOM` and Node types. Host adapters translate native
  requests into `ApiRequest`.
- **REST:** routes match an HTTP method and path, extracting named parameters from `:param`
  segments. Unmatched requests return `null` from the router so the server can try the next handler.
- **GraphQL:** `GraphQLHandlerOptions.schema` is typed as `unknown`; pass a callable executor or an
  object with `execute` from your GraphQL library. No GraphQL runtime is bundled.
- **Resolution order:** middleware → REST routers → GraphQL handlers → fallback; `404` when nothing
  matches, consistent `500` responses for thrown errors.
- **Full-stack integrations:** `fallback` works with `@tarsierjs/server-renderer`, routes can read
  content from `@tarsierjs/content`, and handlers share request/response conventions with
  `@tarsierjs/data`.

## Host adapters

- **`@tarsierjs/adapters/node`** — `toNodeHandler(server)` reads `node:http` incoming requests
  (including JSON, form, and text bodies) and writes status, headers, and response bodies.
- **`@tarsierjs/adapters/fetch`** — `toFetchHandler(server)` accepts a standard `Request` and returns a
  `Response`, suitable for edge/serverless Fetch runtimes.

The adapters package has no root entry point, so host-specific code stays split by subpath.

## Page rendering and content

For server-rendered pages, render a component with `renderToString` or `renderToStream` from
`@tarsierjs/server-renderer`, load `.trm` content with `@tarsierjs/content`, and return the HTML from a
route or fallback handler. See [Content & CMS](/advanced/content) and
[File types](/guide/file-types).
