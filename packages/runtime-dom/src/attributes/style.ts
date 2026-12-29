// Style attribute binding helper.
/** Object form of the `style` binding. */
export type StyleObject = Readonly<Record<string, string | number | null | undefined>>;

/** Values accepted by the `style` binding. */
export type StyleValue = string | StyleObject | null | undefined;

const UNITLESS_PROPERTIES = new Set([
  'animationIterationCount',
  'columnCount',
  'fillOpacity',
  'flex',
  'flexGrow',
  'flexShrink',
  'floodOpacity',
  'fontWeight',
  'gridColumn',
  'gridRow',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'stopOpacity',
  'strokeMiterlimit',
  'strokeOpacity',
  'strokeWidth',
  'tabSize',
  'widows',
  'zIndex',
  'zoom',
]);

function toCssPropertyName(name: string): string {
  if (name.startsWith('--')) return name;
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Applies a string or object style value and updates only style properties. */
export function setStyle(element: Element, value: StyleValue): void {
  const style = (element as HTMLElement).style;
  if (value === null || value === undefined) {
    style.cssText = '';
    return;
  }
  if (typeof value === 'string') {
    style.cssText = value;
    return;
  }

  style.cssText = '';
  for (const [name, raw] of Object.entries(value)) {
    if (raw === null || raw === undefined) continue;
    const property = toCssPropertyName(name);
    if (typeof raw === 'number' && raw !== 0 && !UNITLESS_PROPERTIES.has(name)) {
      style.setProperty(property, `${raw}px`);
    } else {
      style.setProperty(property, String(raw));
    }
  }
}
