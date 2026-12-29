// Application types and the renderer adapter boundary.
//
// Core is platform-neutral and never imports a browser renderer. Platform
// packages (for example @jobet1995/runtime-dom) implement `RendererAdapter`, and
// the application entry point composes core with that adapter.
import type { AnyComponent } from '../types/component.js';

/** Handle returned when a component tree is mounted into a container. */
export interface RenderHandle {
  /** Removes the mounted tree and disposes its reactive owners. */
  unmount(): void;
}

/**
 * Platform adapter that knows how to mount a Tarsier.js component tree.
 *
 * @typeParam Container - platform-specific mount target. Core treats it as an
 * opaque value; the browser adapter uses `Element | DocumentFragment`.
 */
export interface RendererAdapter<Container = unknown> {
  /** Mounts `component` inside `container` and returns a handle to the mount. */
  mount(component: AnyComponent, container: Container): RenderHandle;
}

/** Options required to create a Tarsier.js application. */
export interface AppOptions<Container = unknown> {
  /** Platform renderer that performs the actual mount. */
  readonly renderer: RendererAdapter<Container>;
  /** Platform-specific container (a DOM element for the browser renderer). */
  readonly container: Container;
}

/** A Tarsier.js application instance. */
export interface App {
  /** Mounts the root component using the configured renderer. */
  mount(): void;
  /** Unmounts the mounted tree, if any. */
  unmount(): void;
}
