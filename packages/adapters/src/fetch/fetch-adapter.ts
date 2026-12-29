// Fetch API adapter placeholder (edge runtimes, serverless, service workers).
// TODO(Phase 6): convert standard `Request` objects to `ApiRequest`, run the
// Tarsier server, and build `Response` objects with correctly merged headers
// and serialised bodies.
import type { TarsierServer } from '@tarsier/server';

/** Fetch-compatible handler bound to a Tarsier server. */
export type FetchHandler = (request: Request) => Promise<Response>;

/**
 * Wraps a Tarsier server as a Fetch API handler.
 *
 * @throws Error until the Phase 6 adapters are implemented.
 */
export function toFetchHandler(server: TarsierServer): FetchHandler {
  void server;
  throw new Error('@tarsier/adapters: toFetchHandler() is not implemented yet.');
}
