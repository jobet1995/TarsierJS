// Class attribute binding helper.
/** Values accepted by the `class` binding. */
export type ClassValue =
  string | readonly string[] | Readonly<Record<string, boolean>> | null | undefined;

function collectClasses(value: ClassValue, classes: string[]): void {
  if (value === null || value === undefined) return;
  if (typeof value === 'string') {
    for (const part of value.split(/\s+/)) {
      if (part.length > 0) classes.push(part);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectClasses(item as ClassValue, classes);
    }
    return;
  }
  for (const [name, enabled] of Object.entries(value)) {
    if (enabled) classes.push(name);
  }
}

/** Applies a class value to an element by updating only its `class` attribute. */
export function setClass(element: Element, value: ClassValue): void {
  const classes: string[] = [];
  collectClasses(value, classes);
  if (classes.length === 0) {
    element.removeAttribute('class');
    return;
  }
  element.setAttribute('class', classes.join(' '));
}
