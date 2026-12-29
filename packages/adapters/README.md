# @tarsierjs/adapters

> Host adapters connecting the platform-neutral `@tarsierjs/server` to Node HTTP and Fetch API
> runtimes.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Entry points

This package has **no root entry point**. Import the host-specific subpath you need so Node code
never bundles Fetch-specific parts and vice versa.

| Subpath                     | Export           | Description                                                                      |
| --------------------------- | ---------------- | -------------------------------------------------------------------------------- |
| `@tarsierjs/adapters/node`  | `toNodeHandler`  | Converts a `TarsierServer` into a `node:http` request handler                    |
| `@tarsierjs/adapters/fetch` | `toFetchHandler` | Converts a `TarsierServer` into a Fetch `(Request) => Promise<Response>` handler |

Types: `NodeHttpHandler`, `FetchHandler`.

## Usage

### Node HTTP

```ts
import { createServer as createHttpServer } from 'node:http';
import { createServer } from '@tarsierjs/server';
import { toNodeHandler } from '@tarsierjs/adapters/node';

const server = createServer({
  rest: [restRouter],
  fallback: renderPage,
});

createHttpServer(toNodeHandler(server)).listen(3000);
```

`toNodeHandler` normalizes the Node `IncomingMessage` method, URL, query, headers, and body
(JSON, URL-encoded forms, or text based on `content-type`) into an `ApiRequest`, calls
`server.handle()`, and writes the normalized status, headers, and serialized body (JSON objects are
serialized with `application/json` when no content type is set; empty/null-body statuses send no
payload).

### Fetch API

```ts
import { createServer } from '@tarsierjs/server';
import { toFetchHandler } from '@tarsierjs/adapters/fetch';

const server = createServer({ rest: [restRouter], fallback: renderPage });
const handler = toFetchHandler(server);

export default { fetch: (request: Request) => handler(request) };
```

`toFetchHandler` accepts a standard `Request`, builds an `ApiRequest` (including parsed JSON/text
bodies), calls `server.handle()`, and returns a standard `Response`. It works in edge runtimes,
serverless functions, and Fetch-capable Node versions.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/server`
