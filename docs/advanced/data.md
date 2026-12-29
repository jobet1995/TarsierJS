---
title: REST & GraphQL data
---

# REST & GraphQL data

::: warning Status: placeholder (Phase 4)
`@tarsier/data` is a typed placeholder package. `createRestClient`, `createGraphQLClient`, and
`createRequestCache` all throw "not implemented".
:::

Tarsier.js is designed to consume both **REST** and **GraphQL** APIs with typed clients, and to
share a request cache between server rendering and browser code.

## Planned clients

```ts
import { createGraphQLClient, createRequestCache, createRestClient } from '@tarsier/data';

// Planned usage — all three functions currently throw.
const rest = createRestClient({ baseUrl: 'https://api.example.com' });
const graphql = createGraphQLClient({ endpoint: 'https://api.example.com/graphql' });
const cache = createRequestCache({ ttlMs: 5000 });
```

### REST

`createRestClient` returns a typed client with `request`, `get`, `post`, `put`, `patch`, and
`delete` methods. Request options cover headers, query parameters, and a request body; JSON
serialisation, response parsing, and error handling are planned.

### GraphQL

`createGraphQLClient` returns a typed client with `query` and `mutate` methods. Each call accepts a
document string, optional typed variables, an operation name, and per-request headers.

### Request cache

`createRequestCache` provides a small key/value store with a configurable time-to-live. It is meant
to be shared by both clients so duplicate requests are deduplicated within a render pass and
responses can be reused during hydration.

## Platform neutrality

`@tarsier/data` is intended to be safe on the server and in the browser: its TypeScript project
omits both `DOM` and Node types, so public APIs must not depend on browser-only globals. REST and
GraphQL calls will run during server rendering and hydrate into the client.

## Open design questions

- How reactive queries integrate with `@tarsier/reactivity` and component rendering.
- How request state is serialised from `@tarsier/server-renderer` and rehydrated without
  refetching.
- Error and retry semantics for REST and GraphQL responses.
- Whether typed GraphQL documents are generated from a schema in a future CLI command.

## TODO

- [ ] Implement REST and GraphQL clients plus the shared request cache (Phase 4).
- [ ] Add reactive query integration and SSR/hydration state transfer.
- [ ] Document authentication headers, error handling, and caching behaviour once implemented.
