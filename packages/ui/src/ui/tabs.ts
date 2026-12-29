// Headless `Tabs` primitive placeholder.
// TODO(Phase 6): implement roving tabindex, arrow-key navigation, and
// aria-controls/aria-labelledby relationships with @tarsier/runtime-dom.
import type { ComponentReturn } from '@tarsier/core';
import type { TabsProps } from './ui-types.js';

/**
 * Headless, unstyled tabs primitive.
 *
 * @throws Error when rendered, until the Phase 6 UI primitives are implemented.
 */
export function Tabs(props: TabsProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/ui: Tabs is not implemented yet.');
}
