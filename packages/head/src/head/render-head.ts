// Head HTML rendering placeholder.
// TODO(Phase 5): escape attribute values and text safely, then render the
// resolved title and deduplicated entries as HTML tags for server-side
// rendering. Never trust raw `attrs` or `text` values.
import type { ResolvedHead } from './head-types.js';

/**
 * Renders resolved head content as HTML tags for server-side rendering.
 *
 * @throws Error until the Phase 5 head layer is implemented.
 */
export function renderHead(head: ResolvedHead): string {
  void head;
  throw new Error('@tarsier/head: renderHead() is not implemented yet.');
}
