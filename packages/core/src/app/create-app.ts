// Application factory placeholder.
// TODO(Phase 1): create a reactive ownership root, ask the renderer adapter to
// mount the root component, and wire `unmount()` to dispose the root.
import type { Component } from '../types/component.js';
import type { App, AppOptions } from './app-types.js';

/**
 * Creates a Tarsier.js application around a root component.
 *
 * @throws Error until the Phase 1 runtime is implemented.
 */
export function createApp<P extends object, Container>(
  root: Component<P>,
  options: AppOptions<Container>,
): App {
  void root;
  void options;
  throw new Error('@tarsier/core: createApp() is not implemented yet.');
}
