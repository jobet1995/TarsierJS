// Node.js HTTP adapter placeholder.
// TODO(Phase 6): convert Node `IncomingMessage`/`ServerResponse` objects to
// `ApiRequest`/`ApiResponse` from @tarsier/server, stream request bodies, map
// headers and query strings, and handle aborted requests and errors.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { TarsierServer } from '@tarsier/server';

/** Node.js HTTP handler bound to a Tarsier server. */
export type NodeHttpHandler = (request: IncomingMessage, response: ServerResponse) => Promise<void>;

/**
 * Wraps a Tarsier server as a Node.js HTTP request handler.
 *
 * @throws Error until the Phase 6 adapters are implemented.
 */
export function toNodeHandler(server: TarsierServer): NodeHttpHandler {
  void server;
  throw new Error('@tarsier/adapters: toNodeHandler() is not implemented yet.');
}
