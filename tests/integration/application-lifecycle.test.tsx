import { createApp, onCleanup, onMount } from '@tarsierjs/core';
import type { JSX } from '@tarsierjs/core/jsx-runtime';
import { createSignal } from '@tarsierjs/reactivity';
import { createRenderer } from '@tarsierjs/runtime-dom';
import { describe, expect, it } from 'vitest';

describe('application lifecycle (integration)', () => {
  it('mounts through createApp, runs lifecycle hooks, and disposes on unmount', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const [count, setCount] = createSignal(0);
    const events: string[] = [];

    function Root(): JSX.Element {
      const value = count();
      events.push(`render:${value}`);
      onMount(() => {
        events.push(`mount:${container.querySelector('output')?.textContent ?? 'missing'}`);
      });
      onCleanup(() => {
        events.push(`cleanup:${value}`);
      });
      return (
        <div>
          <output data-testid="count">{value}</output>
        </div>
      );
    }

    const app = createApp(Root, { renderer: createRenderer(), container });
    app.mount();

    expect(container.querySelector('output')?.textContent).toBe('0');
    expect(events).toEqual(['render:0', 'mount:0']);

    setCount(1);
    expect(container.querySelector('output')?.textContent).toBe('1');
    expect(events).toEqual(['render:0', 'mount:0', 'cleanup:0', 'render:1']);

    app.unmount();
    expect(container.innerHTML).toBe('');
    expect(events).toEqual(['render:0', 'mount:0', 'cleanup:0', 'render:1', 'cleanup:1']);

    setCount(2);
    expect(events).toHaveLength(5);

    expect(() => app.mount()).not.toThrow();
    app.unmount();
    expect(() => app.unmount()).not.toThrow();
    container.remove();
  });
});
