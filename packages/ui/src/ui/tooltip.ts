// Headless `Tooltip` primitive placeholder.
// TODO(Phase 6): implement hover/focus show-hide delays, aria-describedby
// wiring, and Escape dismissal with @tarsier/runtime-dom.
import type { ComponentReturn } from '@tarsier/core';
import type { TooltipProps } from './ui-types.js';

/**
 * Headless, unstyled tooltip primitive.
 *
 * @throws Error when rendered, until the Phase 6 UI primitives are implemented.
 */
export function Tooltip(props: TooltipProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/ui: Tooltip is not implemented yet.');
}
