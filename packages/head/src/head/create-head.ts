// Head manager placeholder.
// TODO(Phase 5): manage title/meta/link/script/style entries with deduplication
// by `key`, title templates, deterministic ordering, and SSR integration with
// @tarsier/server-renderer (collect during render, stream into the document,
// reconcile during hydration). Keep this package free of DOM globals.
import type { HeadManager, HeadOptions } from './head-types.js';

/**
 * Creates a document head manager.
 *
 * @throws Error until the Phase 5 head layer is implemented.
 */
export function createHead(options?: HeadOptions): HeadManager {
  void options;
  throw new Error('@tarsier/head: createHead() is not implemented yet.');
}
