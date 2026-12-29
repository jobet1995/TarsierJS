// Direct DOM mount placeholder.
// TODO(Phase 1): evaluate the component inside an ownership root, build DOM
// nodes directly, and attach them to `container`.
import type { AnyComponent, RenderHandle } from '@tarsier/core';
import type { DomContainer } from '../elements/element-types.js';

/**
 * Mounts a component tree into a DOM container.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function mount(component: AnyComponent, container: DomContainer): RenderHandle {
  void component;
  void container;
  throw new Error('@tarsier/runtime-dom: mount() is not implemented yet.');
}
