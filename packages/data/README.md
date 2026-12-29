# @jobet1995/data

> Typed REST and GraphQL clients with a shared request cache for Tarsier.js applications.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                | Description                                                                 |
| --------------------- | --------------------------------------------------------------------------- |
| `createRestClient`    | REST client with `request`, `get`, `post`, `put`, `patch`, and `delete`     |
| `RestClientError`     | Error for non-2xx responses (`status`, `body`, `url`, `method`)             |
| `createGraphQLClient` | GraphQL client with `query` and `mutate`                                    |
| `GraphQLClientError`  | Error for HTTP/GraphQL failures (`errors`, `data`, `status`, `body`)        |
| `createRequestCache`  | TTL cache with `get`, `set`, `delete`, `clear`, and deduplicating `request` |

Types include `RestClient`, `RestClientOptions`, `RestRequestOptions`, `GraphQLClient`,
`GraphQLClientOptions`, `GraphQLRequestOptions`, `RequestCache`, `RequestCacheOptions`, `FetchLike`,
`FetchRequestInit`, `FetchResponse`, and `GraphQLError`.

## Usage

```ts
import { createGraphQLClient, createRequestCache, createRestClient } from '@jobet1995/data';

const cache = createRequestCache({ ttlMs: 5000 });

const rest = createRestClient({
  baseUrl: 'https://api.example.com',
  headers: { Accept: 'application/json' },
  cache,
});

const users = await rest.get<{ id: string; name: string }[]>('/users', {
  query: { page: 1, active: true, tag: ['a', 'b'] },
});
await rest.post('/users', { name: 'Ada' });

const graphql = createGraphQLClient({
  endpoint: 'https://api.example.com/graphql',
  headers: { Authorization: 'Bearer token' },
  cache,
});
const data = await graphql.query<{ viewer: { name: string } }>('query Viewer { viewer { name } }');
```

## Behaviour

- **REST:** normalizes base/path slashes, merges query parameters (arrays repeat the key, nullish
  values skipped, existing query/hash preserved), merges headers case-insensitively, sends strings
  as-is and JSON-serializes other bodies with `Content-Type: application/json` when unset, parses
  JSON or text responses, and returns `undefined` for empty responses. GET requests use the cache.
- **GraphQL:** POSTs `{ query, variables?, operationName? }`, merges headers, caches queries
  (mutations never cached), and throws `GraphQLClientError` for HTTP or GraphQL errors while
  preserving partial `data`.
- **Cache:** `ttlMs` must be a non-negative number (default: no expiry) and expiry uses
  `Date.now()`. `request(key, loader)` returns cached values, deduplicates concurrent in-flight
  loads, caches fulfilled values, and drops failed loads so callers can retry.
- **Platform-neutral:** no DOM or Node types. Pass a `fetch` implementation or rely on
  `globalThis.fetch`; the clients throw a descriptive error when neither is available.
- **SSR:** share one cache per render pass to deduplicate requests and reuse data during hydration.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies.
