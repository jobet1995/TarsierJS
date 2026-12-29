// State serialisation placeholder.
// TODO(Phase 4): serialise state safely for embedding in an HTML document and
// pair it with a matching client-side deserialiser.

/**
 * Serialises application state for embedding in server-rendered HTML.
 *
 * @throws Error until Phase 4 is implemented.
 */
export function serializeState(state: unknown): string {
  void state;
  throw new Error('@tarsier/server-renderer: serializeState() is not implemented yet.');
}
