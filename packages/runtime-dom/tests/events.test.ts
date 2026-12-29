import { describe, expect, it, vi } from 'vitest';
import { addEventListener } from '../src/index.js';

describe('events', () => {
  it('attaches a listener and returns a disposer that removes it', () => {
    const button = document.createElement('button');
    const handler = vi.fn();
    const dispose = addEventListener(button, 'click', handler);

    button.dispatchEvent(new Event('click'));
    expect(handler).toHaveBeenCalledTimes(1);

    dispose();
    dispose();
    button.dispatchEvent(new Event('click'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('supports arrays of handlers on the same event', () => {
    const button = document.createElement('button');
    const first = vi.fn();
    const second = vi.fn();
    const dispose = addEventListener(button, 'click', [first, second]);

    button.dispatchEvent(new MouseEvent('click'));
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);

    dispose();
    button.dispatchEvent(new MouseEvent('click'));
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('passes the original DOM event to the handler', () => {
    const button = document.createElement('button');
    let received: Event | null = null;
    addEventListener(button, 'custom', (event) => {
      received = event;
    });

    const event = new CustomEvent('custom', { detail: { ok: true } });
    button.dispatchEvent(event);
    expect(received).toBe(event);
  });
});
