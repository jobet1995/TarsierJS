// State serialisation helper for embedding in server-rendered HTML.
const UNSAFE_STATE_CHARACTERS: Readonly<Record<string, string>> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

/**
 * Serialises application state as JSON that is safe to embed in an HTML
 * document (characters that can break out of script elements are escaped).
 */
export function serializeState(state: unknown): string {
  const json = JSON.stringify(state);
  if (json === undefined) return 'null';
  return json.replace(
    /[<>&\u2028\u2029]/g,
    (character) => UNSAFE_STATE_CHARACTERS[character] ?? character,
  );
}
