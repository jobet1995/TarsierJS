// Headless `Dialog` primitive placeholder.
// TODO(Phase 6): implement focus trapping, Escape-to-close, scroll locking,
// aria-modal wiring, and portal mounting with @tarsier/runtime-dom.
import type { ComponentReturn } from '@tarsier/core';
import type { DialogProps } from './ui-types.js';

/**
 * Headless, unstyled dialog primitive.
 *
 * @throws Error when rendered, until the Phase 6 UI primitives are implemented.
 */
export function Dialog(props: DialogProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/ui: Dialog is not implemented yet.');
}
