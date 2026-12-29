// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createSignal } from '../src/index.js';

describe('signal', () => {
  it.todo('returns a getter and setter initialised with the starting value');
  it.todo('updates through both the value and updater forms of the setter');
  it.todo('notifies subscribers only when the value changes');
  it.todo('supports custom equality checks');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createSignal(0)).toThrowError(/createSignal\(\) is not implemented/i);
  });
});
