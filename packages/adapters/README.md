# @tarsier/adapters

> Host adapters that connect Tarsier.js servers to Node.js HTTP and Fetch API runtimes.

**Status:** scaffolding only (Phase 6 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Subpaths

| Import path               | Export           | Runtime target                           |
| ------------------------- | ---------------- | ---------------------------------------- |
| `@tarsier/adapters/node`  | `toNodeHandler`  | Node.js `node:http` servers              |
| `@tarsier/adapters/fetch` | `toFetchHandler` | Edge, serverless, and Fetch API runtimes |

```ts
import { createServer } from '@tarsier/server';
import { toNodeHandler } from '@tarsier/adapters/node';
import { toFetchHandler } from '@tarsier/adapters/fetch';

// Planned usage — every function currently throws "not implemented".
const server = createServer();
const nodeHandler = toNodeHandler(server); // (req, res) => Promise<void>
const fetchHandler = toFetchHandler(server); // (request: Request) => Promise<Response>
```

## Design notes

- `@tarsier/server` stays platform-neutral; host-specific code lives here in subpath modules so a
  Node app never bundles Fetch-specific types and an edge app never bundles `node:http`.
- The Node adapter targets `node:http` request/response objects; the Fetch adapter targets standard
  `Request`/`Response` objects used by edge and serverless runtimes.
- Request body streaming, header normalisation, error-to-500 mapping, and adapter-specific tests
  (Node environment) are planned.
- The package exposes no root entry point (`main`/`types` are intentionally absent); import one of
  the two subpaths.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/server`
