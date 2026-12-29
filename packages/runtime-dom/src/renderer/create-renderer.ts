// Browser renderer factory placeholder.
// TODO(Phase 1): create a renderer that mounts component trees directly into
// DOM containers and exposes the `RendererAdapter` contract from @tarsier/core.
import type { DomRenderer, RendererOptions } from './renderer-types.js';

/**
 * Creates the browser DOM renderer adapter used by `createApp`.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function createRenderer(options?: RendererOptions): DomRenderer {
  void options;
  throw new Error('@tarsier/runtime-dom: createRenderer() is not implemented yet.');
}
