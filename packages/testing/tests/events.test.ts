import { describe, expect, it } from 'vitest';
import { click, fireEvent } from '../src/index.js';

describe('events', () => {
  it.todo('dispatches a bubbling click event');
  it.todo('dispatches a custom event with detail and options');
  it.todo('returns false when the event is canceled');

  it('fails loudly while placeholder implementations are in place', () => {
    const button = document.createElement('button');

    expect(() => fireEvent(button, new Event('click'))).toThrowError(
      /fireEvent\(\) is not implemented/i,
    );
    expect(() => click(button)).toThrowError(/click\(\) is not implemented/i);
  });
});
