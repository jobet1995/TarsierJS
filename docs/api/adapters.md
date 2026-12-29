---
title: Adapters API
---

# `@tarsierjs/adapters` API

Host adapters connecting the platform-neutral `@tarsierjs/server` to Node HTTP and Fetch API runtimes.
The package has **no root entry point**; import the host-specific subpath:

```ts
import { toNodeHandler } from '@tarsierjs/adapters/node';
import { toFetchHandler } from '@tarsierjs/adapters/fetch';
```

## `@tarsierjs/adapters/node`

| Export          | Kind     | Description                                              |
| --------------- | -------- | -------------------------------------------------------- |
| `toNodeHandler` | function | Wraps a `TarsierServer` as a `node:http` request handler |

Types: `NodeHttpHandler = (request: IncomingMessage, response: ServerResponse) => Promise<void>`.

```ts
import { createServer as createHttpServer } from 'node:http';
import { createServer } from '@tarsierjs/server';
import { toNodeHandler } from '@tarsierjs/adapters/node';

const server = createServer({ rest: [restRouter], fallback: renderPage });
createHttpServer(toNodeHandler(server)).listen(3000);
```

Behavior:

- Normalizes the HTTP method (uppercased, defaulting to `GET`), URL path and query parameters
  (including absolute URLs), and headers (lowercased; arrays joined with `, `).
- Reads request bodies for methods other than `GET`/`HEAD`; parses JSON for
  `application/json`/`+json` content types (invalid JSON produces a 500 response), URL-encoded forms
  for `application/x-www-form-urlencoded`, otherwise text. Without a content type, JSON-looking
  bodies are parsed opportunistically.
- Calls `server.handle(apiRequest)` and writes the normalized status (integers 100–599; otherwise
  200), headers, and serialized body: `null`/`undefined` sends no body; strings are sent as text;
  `Uint8Array`, `ArrayBuffer`, and typed-array views are sent as raw bytes; other values are
  JSON-serialized with `content-type: application/json` when no content type was set. Statuses
  204, 205, and 304 never send a body.
- Uncaught errors produce a JSON `500` response `{ "error": "Internal Server Error" }` when headers
  have not been sent.

## `@tarsierjs/adapters/fetch`

| Export           | Kind     | Description                                                                 |
| ---------------- | -------- | --------------------------------------------------------------------------- |
| `toFetchHandler` | function | Wraps a `TarsierServer` as a Fetch handler `(Request) => Promise<Response>` |

Types: `FetchHandler = (request: Request) => Promise<Response>`.

```ts
import { createServer } from '@tarsierjs/server';
import { toFetchHandler } from '@tarsierjs/adapters/fetch';

const server = createServer({ rest: [restRouter], fallback: renderPage });
export default { fetch: toFetchHandler(server) };
```

Behavior:

- Builds an `ApiRequest` from a standard `Request`: uppercased method, URL path/query, lowercased
  headers, and parsed body (JSON, URL-encoded form, or text; `GET`/`HEAD` bodies are ignored).
- Calls `server.handle()` and returns a standard `Response` with the same status normalization,
  header merging (ensuring `content-type: application/json` for JSON payloads), and null-body status
  handling as the Node adapter.
- Errors return a JSON `500` response `{ "error": "Internal Server Error" }`.

Because Node and Fetch code are isolated in separate subpaths, edge/serverless bundles do not pull
in Node built-ins and Node servers never bundle Fetch-specific code.

## See also

- [Server API](/api/server)
- [Server & API routes](/advanced/server)
- [Ecosystem modules](/advanced/ecosystem)
