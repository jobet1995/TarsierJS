import type { JSX } from '@jobet1995/core/jsx-runtime';
import { createSignal } from '@jobet1995/reactivity';
import '@jobet1995/runtime-dom';
import { hydrate, renderToString } from '@jobet1995/server-renderer';
import { describe, expect, it, vi } from 'vitest';

describe('SSR and hydration (integration)', () => {
  it('renders markup on the server and hydrates it with interactive updates', () => {
    const container = document.createElement('div');
    const [count, setCount] = createSignal(0);

    function Counter(): JSX.Element {
      return (
        <div class="counter">
          <output data-testid="count">{count()}</output>
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Increment
          </button>
        </div>
      );
    }

    const html = renderToString(Counter);
    expect(html).toBe(
      '<div class="counter"><output data-testid="count">0</output><button type="button">Increment</button></div>',
    );
    container.innerHTML = html;

    const onMismatch = vi.fn();
    const handle = hydrate(Counter, container, { onMismatch });
    expect(onMismatch).not.toHaveBeenCalled();
    expect(container.innerHTML).toBe(html);

    container.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(container.querySelector('output')?.textContent).toBe('1');

    handle.unmount();
    expect(container.innerHTML).toBe('');
  });
});
