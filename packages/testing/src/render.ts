// Render helper: mounts a component into a DOM container through
// @jobet1995/runtime-dom, tracks the mount for automatic cleanup, and feeds the
// active container to `screen`.
import type { AnyComponent, RenderHandle } from '@jobet1995/core';
import { createRenderer } from '@jobet1995/runtime-dom';
import { registerRender, unregisterRender } from './cleanup.js';

/** Options for `render`. */
export interface RenderOptions {
  /**
   * Element that receives the rendered tree. Defaults to a new `div` attached
   * to `document.body`.
   */
  readonly container?: Element;
}

/** Result returned by `render`. */
export interface RenderResult {
  /** Element containing the rendered tree. */
  readonly container: Element;
  /** Unmounts the rendered tree. */
  unmount(): void;
}

interface InternalRenderRecord {
  readonly container: Element;
  readonly isDefault: boolean;
  dispose(): void;
}

/**
 * Mounts a component into a test container.
 */
export function render(component: AnyComponent, options?: RenderOptions): RenderResult {
  const explicitContainer = options?.container;
  let container: Element;
  let isDefault: boolean;

  if (explicitContainer !== undefined) {
    container = explicitContainer;
    isDefault = false;
  } else {
    if (typeof document === 'undefined' || document.body === null) {
      throw new Error('@jobet1995/testing: render() requires a DOM document with a body.');
    }
    container = document.createElement('div');
    document.body.appendChild(container);
    isDefault = true;
  }

  let handle: RenderHandle;
  try {
    const ownerDocument = container.ownerDocument;
    const renderer =
      ownerDocument !== null ? createRenderer({ document: ownerDocument }) : createRenderer();
    handle = renderer.mount(component, container);
  } catch (error) {
    if (isDefault && container.parentNode !== null) {
      container.parentNode.removeChild(container);
    }
    throw error;
  }

  let disposed = false;
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    unregisterRender(record);

    let firstError: unknown;
    let hasError = false;
    try {
      handle.unmount();
    } catch (error) {
      hasError = true;
      firstError = error;
    }
    if (isDefault && container.parentNode !== null) {
      try {
        container.parentNode.removeChild(container);
      } catch (error) {
        if (!hasError) {
          hasError = true;
          firstError = error;
        }
      }
    }
    if (hasError) throw firstError;
  };

  const record: InternalRenderRecord = { container, isDefault, dispose };
  registerRender(record);

  return {
    container,
    unmount(): void {
      dispose();
    },
  };
}
