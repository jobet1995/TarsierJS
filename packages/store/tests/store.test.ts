// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createStore } from '../src/index.js';

describe('createStore', () => {
  it.todo('exposes a reactive state accessor initialised from initialState');
  it.todo('merges partial updates immutably through setState');
  it.todo('notifies subscribers only when the state actually changes');
  it.todo('restores the initial state on reset');
  it.todo('supports isolated per-request stores during server rendering');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createStore({ name: 'session', initialState: { userId: null } })).toThrowError(
      /createStore\(\) is not implemented/i,
    );
  });
});
