import { describe, expect, it } from 'vitest';
import { cleanup } from '../src/index.js';

describe('cleanup', () => {
  it.todo('unmounts every tree rendered through render');
  it.todo('is safe to call when nothing has been rendered');
  it.todo('can be registered as an afterEach hook');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => cleanup()).toThrowError(/cleanup\(\) is not implemented/i);
  });
});
