// REST client factory placeholder.
// TODO(Phase 4): implement request URLs, query serialisation, headers, JSON
// bodies, response parsing, error handling, and request-cache integration.
// Keep the implementation platform-neutral (no DOM-only APIs).
import type { RestClient, RestClientOptions } from './rest-types.js';

/**
 * Creates a typed REST client.
 *
 * @throws Error until the Phase 4 data layer is implemented.
 */
export function createRestClient(options: RestClientOptions): RestClient {
  void options;
  throw new Error('@tarsier/data: createRestClient() is not implemented yet.');
}
