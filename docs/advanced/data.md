---
title: REST & GraphQL data
---

# REST & GraphQL data

`@tarsierjs/data` provides typed **REST** and **GraphQL** clients plus a shared request cache.
Clients are platform-neutral: pass a `fetch` implementation or use `globalThis.fetch` in browsers,
Node 22+, and Fetch runtimes.

## Clients

```ts
import { createGraphQLClient, createRequestCache, createRestClient } from '@tarsierjs/data';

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
await rest.patch('/users/1', { name: 'Grace' });

const graphql = createGraphQLClient({
  endpoint: 'https://api.example.com/graphql',
  headers: { Authorization: 'Bearer token' },
  cache,
});

const data = await graphql.query<{ viewer: { name: string } }>('query Viewer { viewer { name } }');
```

### REST

`createRestClient` returns a typed client with `request`, `get`, `post`, `put`, `patch`, and
`delete` methods.

- Base URL trailing slashes and path leading slashes are normalized; relative paths are appended to
  the base. Query parameters merge into existing query strings (preserving hash fragments), arrays
  repeat the key (`tag=a&tag=b`), and `null`/`undefined` values are skipped.
- Default headers merge with per-request headers; header names are merged
  case-insensitively. String bodies are sent as-is; other bodies are JSON-serialized and
  `Content-Type: application/json` is added when no content type is set.
- JSON responses are parsed automatically; text responses return text; empty responses return
  `undefined`.
- Non-2xx responses throw `RestClientError` with `status`, `body`, `url`, and `method`.
- GET requests are cached/deduplicated when a `cache` is provided.

### GraphQL

`createGraphQLClient` returns a typed client with `query` and `mutate` methods. Options accept
`endpoint` (or its alias `url`), default `headers`, an injectable `fetch`, and an optional `cache`.

- Requests POST JSON `{ query, variables?, operationName? }` with merged headers and
  `Content-Type: application/json`.
- Queries are cached when a cache is provided (the cache key includes endpoint, document,
  variables, operation name, and headers); mutations are never cached.
- HTTP failures and GraphQL `errors` throw `GraphQLClientError` with `errors`, `data` (including
  partial data when present), `status`, and `body`.

### Request cache

`createRequestCache({ ttlMs })` provides a small key/value cache plus `request(key, loader)` for
deduplicating concurrent loads.

- `get` removes and returns `undefined` for expired entries; `ttlMs` must be a non-negative number
  and defaults to no expiry (`Date.now()` is used for expiry).
- `request` returns cached values immediately, shares the same promise for concurrent callers with
  the same key, stores resolved values, and does not cache rejections (failed in-flight entries are
  cleared so a later call can retry).
- `delete` clears the cached value and any in-flight entry; `clear` empties the entire cache.

## Platform neutrality

The package omits `DOM` and Node types. It uses a minimal structural fetch contract (`FetchLike`,
`FetchRequestInit`, `FetchResponse`) exported from the package root so the clients work in browsers,
server runtimes, and tests without requiring DOM typings. Share one cache per render pass during SSR
to deduplicate requests and reuse data during hydration.

## See also

- [Data API](/api/data)
- [Server & API routes](/advanced/server)
- [Forms & validation](/advanced/forms)
