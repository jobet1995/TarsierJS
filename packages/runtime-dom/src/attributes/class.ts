// Class attribute binding placeholder.
// TODO(Phase 1): reconcile string, array, and object class values efficiently.

/** Values accepted by the `class` binding. */
export type ClassValue =
  string | readonly string[] | Readonly<Record<string, boolean>> | null | undefined;

/**
 * Applies a class value to an element.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function setClass(element: Element, value: ClassValue): void {
  void element;
  void value;
  throw new Error('@tarsier/runtime-dom: setClass() is not implemented yet.');
}
