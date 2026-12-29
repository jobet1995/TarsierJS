// Direct DOM mount helper.
import type { AnyComponent, RenderHandle } from '@tarsierjs/core';
import type { DomContainer } from '../elements/element-types.js';
import { mountWithDocument } from './dom-renderer.js';

/** Mounts a component tree into a DOM container and returns an unmount handle. */
export function mount(component: AnyComponent, container: DomContainer): RenderHandle {
  return mountWithDocument(component, container);
}
