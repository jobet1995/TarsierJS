// Headless `Menu` primitive placeholder.
// TODO(Phase 6): implement roving focus, typeahead, aria-activedescendant,
// outside-click dismissal, and keyboard navigation with @tarsier/runtime-dom.
import type { ComponentReturn } from '@tarsier/core';
import type { MenuProps } from './ui-types.js';

/**
 * Headless, unstyled menu primitive.
 *
 * @throws Error when rendered, until the Phase 6 UI primitives are implemented.
 */
export function Menu(props: MenuProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/ui: Menu is not implemented yet.');
}
