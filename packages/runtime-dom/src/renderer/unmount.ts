// Direct DOM unmount helper.
import type { DomContainer } from '../elements/element-types.js';
import { unmountFromContainer } from './dom-renderer.js';

/** Unmounts whatever Tarsier.js tree is mounted in `container`. */
export function unmount(container: DomContainer): void {
  unmountFromContainer(container);
}
