// Fine-grained dynamic attribute binding.
import { createEffect, createRoot } from '@jobet1995/reactivity';
import { setAttribute } from '../attributes/set-attribute.js';
import { setClass } from '../attributes/class.js';
import { setStyle } from '../attributes/style.js';

/** Produces the current attribute value for a dynamic binding. */
export type AttributeSource = () => unknown;

/** Binds an attribute to a reactive source and returns a disposer. */
export function createDynamicAttribute(
  element: Element,
  name: string,
  source: AttributeSource,
): () => void {
  const dispose = createRoot((disposeRoot) => {
    createEffect(() => {
      const value = source();
      if (name === 'class' || name === 'className') {
        setClass(element, value as string | readonly string[] | Record<string, boolean> | null);
      } else if (name === 'style') {
        setStyle(element, value as string | Record<string, string | number | null> | null);
      } else {
        setAttribute(element, name, value);
      }
    });
    return disposeRoot;
  });

  let active = true;
  return () => {
    if (!active) return;
    active = false;
    dispose();
  };
}
