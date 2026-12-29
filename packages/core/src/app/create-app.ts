// Application factory composing core with a platform renderer adapter.
import { createRoot } from '../ownership/index.js';
import type { Component } from '../types/component.js';
import type { App, AppOptions, RenderHandle } from './app-types.js';

/** Creates a Tarsier.js application around a root component. */
export function createApp<P extends object, Container>(
  root: Component<P>,
  options: AppOptions<Container>,
): App {
  let handle: RenderHandle | null = null;
  let disposeRoot: (() => void) | null = null;
  let mounted = false;

  return {
    mount(): void {
      if (mounted) {
        throw new Error('@jobet1995/core: this application is already mounted.');
      }
      mounted = true;

      createRoot((dispose) => {
        disposeRoot = dispose;
        handle = options.renderer.mount(root as Component<never>, options.container);
      });
    },

    unmount(): void {
      if (!mounted) return;
      mounted = false;

      const currentHandle = handle;
      handle = null;
      currentHandle?.unmount();

      const dispose = disposeRoot;
      disposeRoot = null;
      dispose?.();
    },
  };
}
