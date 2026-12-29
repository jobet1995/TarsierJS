import { describe, expect, it } from 'vitest';
import { createSignal } from '@tarsier/reactivity';
import { ReactiveCounter } from '../fixtures/reactive-component';

describe('reactive updates (integration)', () => {
  it.todo('re-renders a dynamic text node when a signal changes');
  it.todo('does not re-render unaffected sibling nodes');
  it.todo('batches multiple writes into a single DOM update');

  it('exposes placeholder reactivity primitives', () => {
    expect(() => createSignal(0)).toThrowError(/createSignal\(\) is not implemented/i);
  });

  it('imports a placeholder fixture component', () => {
    expect(typeof ReactiveCounter).toBe('function');
  });
});
