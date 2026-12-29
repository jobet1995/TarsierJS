import { describe, expect, it } from 'vitest';
import { createApp } from '@tarsier/core';
import { createRenderer } from '@tarsier/runtime-dom';
import { Greeting } from '../fixtures/basic-component';

describe('application lifecycle (integration)', () => {
  it.todo('mounts an application through a renderer adapter');
  it.todo('runs onMount callbacks after the first render');
  it.todo('disposes effects and cleanups on unmount');

  it('resolves the renderer adapter boundary from both workspace packages', () => {
    expect(typeof createApp).toBe('function');
    expect(typeof createRenderer).toBe('function');
    expect(() => createRenderer()).toThrowError(/createRenderer\(\) is not implemented/i);
  });

  it('reports that createApp is not implemented yet', () => {
    const renderer = {
      mount: () => ({ unmount: () => undefined }),
    };

    expect(() =>
      createApp(Greeting, { renderer, container: document.createElement('div') }),
    ).toThrowError(/createApp\(\) is not implemented/i);
  });
});
