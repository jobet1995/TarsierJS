// @vitest-environment node

import { createEffect, createSignal } from '@tarsierjs/reactivity';
import { describe, expect, it } from 'vitest';
import type { RendererAdapter } from '../src/index.js';
import { createApp, onCleanup } from '../src/index.js';

describe('app', () => {
  it('composes core with a platform renderer adapter', () => {
    const calls: unknown[] = [];
    const renderer: RendererAdapter<{ id: string }> = {
      mount(component, container) {
        calls.push(component, container);
        return { unmount: () => calls.push('unmounted') };
      },
    };
    const Root = () => null;
    const app = createApp(Root, { renderer, container: { id: 'root' } });

    app.mount();
    expect(calls).toEqual([Root, { id: 'root' }]);
  });

  it('runs the renderer mount inside a reactive ownership root and disposes it on unmount', () => {
    const [count, setCount] = createSignal(0);
    const seen: number[] = [];
    const cleanups: string[] = [];
    const renderer: RendererAdapter<null> = {
      mount() {
        createEffect(() => {
          seen.push(count());
        });
        onCleanup(() => {
          cleanups.push('root cleanup');
        });
        return { unmount: () => cleanups.push('handle unmount') };
      },
    };
    const app = createApp(() => null, { renderer, container: null });

    app.mount();
    expect(seen).toEqual([0]);
    setCount(1);
    expect(seen).toEqual([0, 1]);

    app.unmount();
    setCount(2);
    expect(seen).toEqual([0, 1]);
    expect(cleanups).toEqual(['handle unmount', 'root cleanup']);
  });

  it('rejects mounting twice and makes unmount idempotent', () => {
    let unmounts = 0;
    const renderer: RendererAdapter<null> = {
      mount: () => ({
        unmount: () => {
          unmounts += 1;
        },
      }),
    };
    const app = createApp(() => null, { renderer, container: null });

    app.unmount();
    expect(unmounts).toBe(0);
    app.mount();
    expect(() => app.mount()).toThrowError(/already mounted/i);
    app.unmount();
    app.unmount();
    expect(unmounts).toBe(1);
  });
});
