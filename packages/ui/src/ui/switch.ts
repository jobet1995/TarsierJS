// Headless `Switch` primitive placeholder.
// TODO(Phase 6): implement role="switch", aria-checked, Space/Enter toggling,
// and form integration with @tarsier/forms.
import type { ComponentReturn } from '@tarsier/core';
import type { SwitchProps } from './ui-types.js';

/**
 * Headless, unstyled switch primitive.
 *
 * @throws Error when rendered, until the Phase 6 UI primitives are implemented.
 */
export function Switch(props: SwitchProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/ui: Switch is not implemented yet.');
}
