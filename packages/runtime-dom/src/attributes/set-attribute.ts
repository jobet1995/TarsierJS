// Attribute binding helper.
/**
 * Sets, updates, or removes an attribute. `null`, `undefined`, and `false`
 * remove the attribute; `true` writes an empty (boolean) attribute.
 */
export function setAttribute(element: Element, name: string, value: unknown): void {
  if (value === null || value === undefined || value === false) {
    element.removeAttribute(name);
    return;
  }
  if (value === true) {
    element.setAttribute(name, '');
    return;
  }
  element.setAttribute(name, String(value));
}
