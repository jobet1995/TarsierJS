// Fine-grained dynamic child binding placeholder.
// TODO(Phase 1): subscribe to `source` and replace only the affected DOM nodes
// between the binding's anchors.
import type { DomChild } from '../elements/element-types.js';

/** Produces the current child value for a dynamic binding. */
export type ChildSource = () => DomChild;

/**
 * Mounts a reactive child source into `parent` and returns a disposer.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function createDynamicChild(
  parent: Node,
  source: ChildSource,
  anchor?: Node | null,
): () => void {
  void parent;
  void source;
  void anchor;
  throw new Error('@tarsier/runtime-dom: createDynamicChild() is not implemented yet.');
}
