import { describe, expect, it } from 'vitest';
import { createRenderer, insert, mount, unmount } from '../src/index.js';

describe('renderer', () => {
  it.todo('mounts a component tree directly into a DOM container');
  it.todo('unmounts the tree and disposes its reactive owners');
  it.todo('creates the browser renderer adapter consumed by createApp');
  it.todo('inserts nodes relative to an anchor node');

  it('fails loudly while placeholder implementations are in place', () => {
    const container = document.createElement('div');

    expect(() => createRenderer()).toThrowError(/createRenderer\(\) is not implemented/i);
    expect(() => mount(() => null, container)).toThrowError(/mount\(\) is not implemented/i);
    expect(() => unmount(container)).toThrowError(/unmount\(\) is not implemented/i);
    expect(() => insert(container, document.createTextNode('child'))).toThrowError(
      /insert\(\) is not implemented/i,
    );
  });
});
