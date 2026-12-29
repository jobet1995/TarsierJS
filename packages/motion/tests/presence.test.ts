// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { Presence } from '../src/index.js';

describe('Presence', () => {
  it.todo('mounts children immediately when when is true');
  it.todo('keeps children mounted until the leave transition completes');
  it.todo('applies enter/leave preset transitions and duration');
  it.todo('skips transitions when the user prefers reduced motion');
  it.todo('removes children immediately when transition is none');

  it('fails loudly while the placeholder component is in place', () => {
    expect(() => Presence({ when: true })).toThrowError(/Presence is not implemented/i);
  });
});
