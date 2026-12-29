// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { hydrate } from '../src/index.js';

describe('hydration', () => {
  it.todo('attaches the client runtime to server-rendered markup');
  it.todo('reports mismatches through HydrationOptions.onMismatch');
  it.todo('recovers from mismatches when recover is enabled');
  it.todo('returns a handle that unmounts the hydrated tree');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => hydrate(() => null, {})).toThrowError(/hydrate\(\) is not implemented/i);
  });
});
