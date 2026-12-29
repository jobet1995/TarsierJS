// Style attribute binding placeholder.
// TODO(Phase 1): diff style strings/objects and update only changed CSS
// properties.

/** Object form of the `style` binding. */
export type StyleObject = Readonly<Record<string, string | number | null | undefined>>;

/** Values accepted by the `style` binding. */
export type StyleValue = string | StyleObject | null | undefined;

/**
 * Applies a style value to an element.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function setStyle(element: Element, value: StyleValue): void {
  void element;
  void value;
  throw new Error('@tarsier/runtime-dom: setStyle() is not implemented yet.');
}
