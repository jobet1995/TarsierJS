// Direct DOM unmount placeholder.
// TODO(Phase 1): dispose the mounted ownership scope, remove reactive bindings,
// and detach the nodes created by `mount`.
import type { DomContainer } from '../elements/element-types.js';

/**
 * Unmounts whatever Tarsier.js tree is mounted in `container`.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function unmount(container: DomContainer): void {
  void container;
  throw new Error('@tarsier/runtime-dom: unmount() is not implemented yet.');
}
