---
title: Data API
---

# `@tarsierjs/data` API

Typed REST and GraphQL clients with a shared, platform-neutral request cache.

## Exports

| Export                | Kind     | Description                                                                      |
| --------------------- | -------- | -------------------------------------------------------------------------------- |
| `createRestClient`    | function | Creates a typed REST client (`request`, `get`, `post`, `put`, `patch`, `delete`) |
| `RestClientError`     | class    | Error with `status`, `body`, `url`, and `method` for non-2xx responses           |
| `createGraphQLClient` | function | Creates a typed GraphQL client (`query`, `mutate`)                               |
| `GraphQLClientError`  | class    | Error with `errors`, `data`, `status`, and `body`                                |
| `createRequestCache`  | function | Creates a TTL cache with `get`, `set`, `delete`, `clear`, `request`              |

## Types

- REST: `RestClient`, `RestClientOptions` (`baseUrl`, `headers?`, `fetch?`, `cache?`),
  `RestRequestOptions`, `RestMethodOptions`, `HttpMethod`, `QueryParams`, `QueryValue`.
- GraphQL: `GraphQLClient`, `GraphQLClientOptions` (`endpoint?` or `url?`, `headers?`, `fetch?`,
  `cache?`), `GraphQLRequestOptions`, `GraphQLVariables`, `GraphQLError`.
- Cache: `RequestCache`, `RequestCacheOptions` (`ttlMs?`).
- Fetch contract: `FetchLike`, `FetchRequestInit`, `FetchResponse`, `FetchResponseHeaders`.

## Semantics

- **REST:** normalizes base/path slashes, merges query parameters (arrays repeat keys, nullish values
  are skipped, existing query/hash preserved), merges headers case-insensitively, serializes non-string
  bodies as JSON with `Content-Type: application/json` when unset, parses JSON or text responses, and
  returns `undefined` for empty responses. GET requests use the supplied cache.
- **GraphQL:** POSTs `{ query, variables?, operationName? }`, merges headers, caches queries (not
  mutations), and throws `GraphQLClientError` for HTTP or GraphQL errors while preserving partial
  `data` when returned.
- **Cache:** `ttlMs` must be a non-negative number (default: no expiry); expiry is measured with
  `Date.now()`. `request(key, loader)` returns cached values, deduplicates concurrent in-flight
  loads, caches fulfilled values, and drops failed loads so callers can retry.
- **Fetch:** uses the injected `fetch` option or `globalThis.fetch`; if neither is available the
  clients throw a descriptive error.

## See also

- [REST & GraphQL data guide](/advanced/data)
