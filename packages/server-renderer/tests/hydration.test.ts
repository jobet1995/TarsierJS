import { Fragment, jsx, jsxs } from '@jobet1995/core/jsx-runtime';
import { createSignal } from '@jobet1995/reactivity';
import { describe, expect, it, vi } from 'vitest';
import { hydrate, renderToString } from '../src/index.js';
import '@jobet1995/runtime-dom';

describe('hydration', () => {
  it('attaches the client runtime to server-rendered markup and supports updates', () => {
    const container = document.createElement('div');
    const [count, setCount] = createSignal(0);
    const Counter = () =>
      jsxs(Fragment, {
        children: [
          jsx('output', { 'data-testid': 'count', children: count() }),
          jsx('button', {
            type: 'button',
            onClick: () => setCount((value) => value + 1),
            children: 'Increment',
          }),
        ],
      });

    container.innerHTML = renderToString(Counter);
    expect(container.innerHTML).toBe(
      '<output data-testid="count">0</output><button type="button">Increment</button>',
    );

    const onMismatch = vi.fn();
    const handle = hydrate(Counter, container, { onMismatch });

    expect(onMismatch).not.toHaveBeenCalled();
    expect(container.innerHTML).toBe(
      '<output data-testid="count">0</output><button type="button">Increment</button>',
    );

    container.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(container.querySelector('output')?.textContent).toBe('1');

    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('reports mismatches and fails fast by default', () => {
    const container = document.createElement('div');
    container.innerHTML = '<div class="server">server text</div>';
    const Client = () => jsx('div', { class: 'client', children: 'client text' });
    const mismatches: { path: string; expected: string; actual: string }[] = [];

    expect(() =>
      hydrate(Client, container, {
        onMismatch: (mismatch) => mismatches.push(mismatch),
      }),
    ).toThrowError(/hydration mismatch/i);
    expect(mismatches.length).toBeGreaterThan(0);
    expect(mismatches[0]?.path).toMatch(/^\//);
    expect(mismatches.some((mismatch) => mismatch.expected.includes('server'))).toBe(true);
    expect(mismatches.some((mismatch) => mismatch.actual.includes('client'))).toBe(true);
    // Server markup stays untouched when hydration fails fast.
    expect(container.innerHTML).toBe('<div class="server">server text</div>');
  });

  it('recovers from mismatches when recover is enabled', () => {
    const container = document.createElement('div');
    container.innerHTML = '<p>server</p>';
    const [value, setValue] = createSignal('client');
    const Client = () => jsx('p', { children: value() });
    const onMismatch = vi.fn();

    const handle = hydrate(Client, container, { recover: true, onMismatch });
    expect(onMismatch).toHaveBeenCalledTimes(1);
    expect(container.innerHTML).toBe('<p>client</p>');

    setValue('updated');
    expect(container.innerHTML).toBe('<p>updated</p>');
    handle.unmount();
  });
});
