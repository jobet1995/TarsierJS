// Fine-grained dynamic attribute binding placeholder.
// TODO(Phase 1): subscribe to `source` and update only the bound attribute.

/** Produces the current attribute value for a dynamic binding. */
export type AttributeSource = () => unknown;

/**
 * Binds an attribute to a reactive source and returns a disposer.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function createDynamicAttribute(
  element: Element,
  name: string,
  source: AttributeSource,
): () => void {
  void element;
  void name;
  void source;
  throw new Error('@tarsier/runtime-dom: createDynamicAttribute() is not implemented yet.');
}
