# @tarsier/data

> Typed REST and GraphQL data clients with request caching for Tarsier.js applications.

**Status:** scaffolding only (Phase 4 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `rest/` — typed REST client (`createRestClient`, `RestClient`, request/query types)
- `graphql/` — typed GraphQL client (`createGraphQLClient`, `GraphQLClient`, error and variable
  types)
- `cache/` — shared request cache (`createRequestCache`) for deduplication and short-lived
  responses

```ts
import { createGraphQLClient, createRequestCache, createRestClient } from '@tarsier/data';

// Planned usage — all three functions currently throw "not implemented".
const rest = createRestClient({ baseUrl: 'https://api.example.com' });
const graphql = createGraphQLClient({ endpoint: 'https://api.example.com/graphql' });
const cache = createRequestCache({ ttlMs: 5000 });
```

## Existing behaviour

| Export                | Kind     | Current state        |
| --------------------- | -------- | -------------------- |
| `createRestClient`    | function | Placeholder (throws) |
| `createGraphQLClient` | function | Placeholder (throws) |
| `createRequestCache`  | function | Placeholder (throws) |

Request, response, query, variable, error, client, and cache types are exported from the package
root.

## Design notes

- The package is **platform-neutral**: its TypeScript project omits both `DOM` and Node types, and
  implementations must use APIs available in browsers and modern Node.js runtimes (for example
  `fetch` once implemented) without browser-only assumptions.
- REST and GraphQL share the request cache so server rendering and hydration can reuse data later.
- Reactive query wrappers belong in a later phase and will build on `@tarsier/reactivity` and
  `@tarsier/server-renderer` once those packages exist; no workspace dependencies are declared yet.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
