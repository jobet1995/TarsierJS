import { describe, expect, it } from 'vitest';
import { addEventListener } from '../src/index.js';

describe('events', () => {
  it.todo('attaches a listener and returns a disposer that removes it');
  it.todo('supports arrays of handlers on the same event');
  it.todo('passes the original DOM event to the handler');

  it('fails loudly while the placeholder implementation is in place', () => {
    const button = document.createElement('button');

    expect(() => addEventListener(button, 'click', () => undefined)).toThrowError(
      /addEventListener\(\) is not implemented/i,
    );
  });
});
