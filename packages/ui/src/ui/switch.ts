// Headless `Switch` primitive.
import type { ComponentReturn } from '@jobet1995/core';
import { jsx } from '@jobet1995/core/jsx-runtime';
import type { SwitchProps } from './ui-types.js';
import { eventKey, type UiKeyboardEvent } from './dom.js';

/**
 * Headless, unstyled switch primitive.
 *
 * Renders a native `button[role="switch"]` with `aria-checked`, supports
 * Space/Enter toggling and click activation, and reports changes through
 * `onCheckedChange`.
 */
export function Switch(props: SwitchProps): ComponentReturn {
  const disabled = props.disabled === true;
  const checked = props.checked === true;

  const requestToggle = (event?: UiKeyboardEvent): void => {
    if (disabled) return;
    if (event !== undefined) {
      event.preventDefault();
    }
    const onCheckedChange = props.onCheckedChange;
    if (onCheckedChange !== undefined) {
      onCheckedChange(!checked);
    }
  };

  return jsx('button', {
    type: 'button',
    role: 'switch',
    'aria-checked': checked ? 'true' : 'false',
    'aria-labelledby': props.labelledBy,
    disabled,
    'data-tarsier-switch': '',
    'data-state': checked ? 'checked' : 'unchecked',
    tabIndex: disabled ? -1 : 0,
    onKeyDown: (event: UiKeyboardEvent): void => {
      const key = eventKey(event);
      if (key === ' ' || key === 'Spacebar' || key === 'Space' || key === 'Enter') {
        requestToggle(event);
      }
    },
    onClick: (): void => {
      requestToggle();
    },
  });
}
