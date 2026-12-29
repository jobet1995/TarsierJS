import { describe, expect, it } from 'vitest';
import { click, fireEvent } from '../src/index.js';

describe('events', () => {
  it('dispatches a bubbling click event', () => {
    const parent = document.createElement('div');
    const button = document.createElement('button');
    parent.appendChild(button);
    let received: Event | null = null;
    parent.addEventListener('click', (event) => {
      received = event;
    });

    const result = click(button);

    expect(result).toBe(true);
    expect(received).toBeInstanceOf(MouseEvent);
    expect(received?.type).toBe('click');
    expect(received?.target).toBe(button);
    expect(received?.bubbles).toBe(true);
    expect(received?.cancelable).toBe(true);
  });

  it('dispatches a custom event with detail and options', () => {
    const parent = document.createElement('section');
    const target = document.createElement('div');
    parent.appendChild(target);
    let received: Event | null = null;
    let detail: unknown = null;
    parent.addEventListener('ping', (event) => {
      received = event;
      detail = (event as CustomEvent<unknown>).detail;
    });

    const event = new CustomEvent('ping', {
      detail: { id: 42 },
      bubbles: true,
      cancelable: true,
    });
    const result = fireEvent(target, event);

    expect(result).toBe(true);
    expect(received).toBe(event);
    expect(detail).toEqual({ id: 42 });
    expect(event.bubbles).toBe(true);
    expect(event.cancelable).toBe(true);
  });

  it('returns false when the event is canceled', () => {
    const button = document.createElement('button');
    button.addEventListener('click', (event) => {
      event.preventDefault();
    });

    expect(click(button)).toBe(false);

    const event = new Event('custom', { cancelable: true });
    button.addEventListener('custom', (customEvent) => {
      customEvent.preventDefault();
    });
    expect(fireEvent(button, event)).toBe(false);
    expect(event.defaultPrevented).toBe(true);
  });

  it('honours click options such as bubbles, cancelable, and detail', () => {
    const parent = document.createElement('div');
    const button = document.createElement('button');
    parent.appendChild(button);
    let parentClicks = 0;
    let received: MouseEvent | null = null;
    parent.addEventListener('click', () => {
      parentClicks += 1;
    });
    button.addEventListener('click', (event) => {
      received = event as MouseEvent;
    });

    const result = click(button, { bubbles: false, cancelable: false, detail: 7 });

    expect(result).toBe(true);
    expect(parentClicks).toBe(0);
    expect(received?.bubbles).toBe(false);
    expect(received?.cancelable).toBe(false);
    expect(received?.detail).toBe(7);
  });

  it('does not report cancellation for a non-cancelable event', () => {
    const button = document.createElement('button');
    button.addEventListener('click', (event) => {
      event.preventDefault();
    });

    expect(click(button, { cancelable: false })).toBe(true);
  });
});
