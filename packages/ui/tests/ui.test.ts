// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { Dialog, Menu, Switch, Tabs, Tooltip } from '../src/index.js';

describe('ui primitives', () => {
  it.todo('Dialog traps focus, closes on Escape, and wires aria attributes');
  it.todo('Menu supports arrow-key roving focus and outside-click dismissal');
  it.todo('Tabs supports arrow navigation and aria-controls relationships');
  it.todo('Tooltip shows on hover/focus, hides on Escape, and links aria-describedby');
  it.todo('Switch toggles with Space/Enter and exposes aria-checked');
  it.todo('primitives are unstyled and update only affected DOM attributes');

  it('fails loudly while placeholder components are in place', () => {
    expect(() => Dialog({ open: false })).toThrowError(/Dialog is not implemented/i);
    expect(() => Menu({ open: false })).toThrowError(/Menu is not implemented/i);
    expect(() => Tabs({ value: 'overview' })).toThrowError(/Tabs is not implemented/i);
    expect(() => Tooltip({ content: 'Tip' })).toThrowError(/Tooltip is not implemented/i);
    expect(() => Switch({ checked: false })).toThrowError(/Switch is not implemented/i);
  });
});
