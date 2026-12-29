// @vitest-environment node

import { describe, expect, it } from 'vitest';
import type { RendererAdapter } from '../src/index.js';
import { createApp } from '../src/index.js';

describe('app', () => {
  it.todo('composes core with a platform renderer adapter');
  it.todo('mounts the root component into the container through the adapter');
  it.todo('disposes the root owner and unmounts the tree on unmount');

  it('exposes createApp as a placeholder that fails loudly', () => {
    const renderer: RendererAdapter<null> = {
      mount: () => ({ unmount: () => undefined }),
    };
    expect(() => createApp(() => null, { renderer, container: null })).toThrowError(
      /createApp\(\) is not implemented/i,
    );
  });
});
