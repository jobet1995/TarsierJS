// Component mount lifecycle hook.
import { registerMountHook } from '../internal/component-context.js';

/**
 * Registers a callback to run after the component's first render has been
 * inserted into the DOM. Must be called during component rendering.
 */
export function onMount(callback: () => void): void {
  registerMountHook(callback);
}
