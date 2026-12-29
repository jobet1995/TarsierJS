// DOM property binding helper.
/**
 * Assigns a DOM property when it exists on the element, falling back to an
 * attribute otherwise.
 */
export function setProperty(element: Element, name: string, value: unknown): void {
  if (name in element) {
    try {
      (element as unknown as Record<string, unknown>)[name] = value;
      return;
    } catch {
      // Fall through to attribute handling for read-only or invalid writes.
    }
  }
  if (value === null || value === undefined || value === false) {
    element.removeAttribute(name);
  } else if (value === true) {
    element.setAttribute(name, '');
  } else {
    element.setAttribute(name, String(value));
  }
}
