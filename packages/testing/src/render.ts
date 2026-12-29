// Render helper placeholder.
// TODO(Phase 3): mount a component into a happy-dom container through
// @tarsier/runtime-dom, track the mount for automatic cleanup, and bind query
// helpers to the container.
import type { AnyComponent } from '@tarsier/core';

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

/**
 * Mounts a component into a test container.
 *
 * @throws Error until the Phase 3 testing utilities are implemented.
 */
export function render(component: AnyComponent, options?: RenderOptions): RenderResult {
  void component;
  void options;
  throw new Error('@tarsier/testing: render() is not implemented yet.');
}
